import { prisma } from "@/lib/prisma";
import { AppError } from "@/middleware/errorHandler";
import type { CreatePostInput, UpdatePostInput, ListPostsQuery } from "@/schemas/posts.schema";
import type { Role } from "@prisma/client";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 100);
}

async function ensureUniqueSlug(baseSlug: string, excludeId?: string): Promise<string> {
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.post.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!existing || existing.id === excludeId) return slug;

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

const POST_SELECT = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  published: true,
  createdAt: true,
  updatedAt: true,
  author: {
    select: { id: true, name: true, email: true },
  },
  tags: {
    select: { id: true, name: true },
  },
  _count: { select: { comments: true } },
} as const;

// ─── Service functions ────────────────────────────────────────────────────────

export async function listPosts(query: ListPostsQuery, isAdmin = false) {
  const { page, limit, tag, search, published } = query;
  const skip = (page - 1) * limit;

  const where = {
    // Non-admins can only see published posts
    ...(isAdmin ? {} : { published: true }),
    // Override with explicit published filter if provided
    ...(published !== undefined ? { published } : {}),
    ...(tag ? { tags: { some: { name: tag } } } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" as const } },
            { content: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      select: POST_SELECT,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.post.count({ where }),
  ]);

  return {
    data: posts,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
}

export async function getPostBySlug(slug: string) {
  const post = await prisma.post.findUnique({
    where: { slug },
    include: {
      author: { select: { id: true, name: true, email: true } },
      tags: { select: { id: true, name: true } },
      comments: {
        include: {
          author: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!post) {
    throw new AppError(404, "Post tidak ditemukan", "POST_NOT_FOUND");
  }

  return post;
}

export async function getPostById(id: string) {
  const post = await prisma.post.findUnique({ where: { id }, select: POST_SELECT });
  if (!post) {
    throw new AppError(404, "Post tidak ditemukan", "POST_NOT_FOUND");
  }
  return post;
}

export async function createPost(data: CreatePostInput, authorId: string) {
  const baseSlug = generateSlug(data.title);
  const slug = await ensureUniqueSlug(baseSlug);

  // Upsert tags
  const tagConnections = await Promise.all(
    data.tags.map((name) =>
      prisma.tag.upsert({
        where: { name },
        create: { name },
        update: {},
        select: { id: true },
      })
    )
  );

  const post = await prisma.post.create({
    data: {
      title: data.title,
      slug,
      content: data.content,
      excerpt: data.excerpt ?? data.content.slice(0, 200).trim(),
      published: data.published,
      authorId,
      tags: { connect: tagConnections },
    },
    select: POST_SELECT,
  });

  return post;
}

export async function updatePost(
  id: string,
  data: UpdatePostInput,
  userId: string,
  role: Role
) {
  const existing = await prisma.post.findUnique({
    where: { id },
    select: { authorId: true },
  });

  if (!existing) {
    throw new AppError(404, "Post tidak ditemukan", "POST_NOT_FOUND");
  }

  if (role !== "ADMIN" && existing.authorId !== userId) {
    throw new AppError(403, "Anda tidak dapat mengubah post ini", "FORBIDDEN");
  }

  let slug: string | undefined;
  if (data.title) {
    const baseSlug = generateSlug(data.title);
    slug = await ensureUniqueSlug(baseSlug, id);
  }

  // Handle tag updates
  let tagUpdate: { set: { id: string }[] } | undefined;
  if (data.tags) {
    const tagConnections = await Promise.all(
      data.tags.map((name) =>
        prisma.tag.upsert({
          where: { name },
          create: { name },
          update: {},
          select: { id: true },
        })
      )
    );
    tagUpdate = { set: tagConnections };
  }

  const post = await prisma.post.update({
    where: { id },
    data: {
      ...(data.title && { title: data.title, slug }),
      ...(data.content && { content: data.content }),
      ...(data.excerpt !== undefined && { excerpt: data.excerpt }),
      ...(data.published !== undefined && { published: data.published }),
      ...(tagUpdate && { tags: tagUpdate }),
    },
    select: POST_SELECT,
  });

  return post;
}

export async function deletePost(id: string, userId: string, role: Role) {
  const existing = await prisma.post.findUnique({
    where: { id },
    select: { authorId: true },
  });

  if (!existing) {
    throw new AppError(404, "Post tidak ditemukan", "POST_NOT_FOUND");
  }

  if (role !== "ADMIN" && existing.authorId !== userId) {
    throw new AppError(403, "Anda tidak dapat menghapus post ini", "FORBIDDEN");
  }

  await prisma.post.delete({ where: { id } });
}

export async function togglePublish(id: string, userId: string, role: Role) {
  const existing = await prisma.post.findUnique({
    where: { id },
    select: { authorId: true, published: true },
  });

  if (!existing) {
    throw new AppError(404, "Post tidak ditemukan", "POST_NOT_FOUND");
  }

  if (role !== "ADMIN" && existing.authorId !== userId) {
    throw new AppError(403, "Anda tidak dapat mengubah post ini", "FORBIDDEN");
  }

  const post = await prisma.post.update({
    where: { id },
    data: { published: !existing.published },
    select: { id: true, published: true, slug: true },
  });

  return post;
}

import { prisma } from "@/lib/prisma";
import { AppError } from "@/middleware/errorHandler";
import type { Role } from "@prisma/client";

export async function getCommentsByPost(postId: string) {
  // Verify post exists
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true },
  });
  if (!post) {
    throw new AppError(404, "Post tidak ditemukan", "POST_NOT_FOUND");
  }

  return prisma.comment.findMany({
    where: { postId },
    include: {
      author: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function createComment(
  postId: string,
  content: string,
  authorId: string
) {
  // Verify post exists and is published
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { published: true },
  });

  if (!post) {
    throw new AppError(404, "Post tidak ditemukan", "POST_NOT_FOUND");
  }

  if (!post.published) {
    throw new AppError(
      403,
      "Tidak dapat berkomentar pada post yang belum dipublikasikan",
      "POST_NOT_PUBLISHED"
    );
  }

  return prisma.comment.create({
    data: { content, postId, authorId },
    include: {
      author: { select: { id: true, name: true } },
    },
  });
}

export async function deleteComment(
  commentId: string,
  userId: string,
  role: Role
) {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { authorId: true },
  });

  if (!comment) {
    throw new AppError(404, "Komentar tidak ditemukan", "COMMENT_NOT_FOUND");
  }

  if (role !== "ADMIN" && comment.authorId !== userId) {
    throw new AppError(
      403,
      "Anda tidak dapat menghapus komentar ini",
      "FORBIDDEN"
    );
  }

  await prisma.comment.delete({ where: { id: commentId } });
}

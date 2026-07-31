"use server";

/**
 * Course Server Actions
 *
 * Data access and mutation layer for course-related operations.
 * Public read actions (getCourses, getCourseBySlug) can be called without auth.
 * Write actions (createCourse, updateCourse) require MENTOR or ADMIN role.
 */

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import type {
  ApiResponse,
  CourseFilters,
  CreateCourseInput,
  UpdateCourseInput,
  PaginatedResponse,
} from "@/types";
import type { CourseLevel, CourseStatus } from "@prisma/client";

// ---------------------------------------------------------------------------
// getCourses
// ---------------------------------------------------------------------------

/**
 * Retrieves a paginated, filtered list of courses.
 *
 * By default only PUBLISHED courses are returned. Admins and mentors
 * fetching their own courses should pass an explicit `status` filter.
 *
 * @param filters - Optional search, level, sort, and pagination params
 */
export async function getCourses(filters: CourseFilters = {}) {
  const {
    search,
    level,
    status = "PUBLISHED",
    isFeatured,
    mentorId,
    sort = "newest",
    page = 1,
    pageSize = 12,
  } = filters;

  const where = {
    status: status as CourseStatus,
    ...(isFeatured !== undefined && { isFeatured }),
    ...(mentorId && { mentorId }),
    ...(level && { level: level as CourseLevel }),
    ...(search && {
      OR: [
        { title: { contains: search, mode: "insensitive" as const } },
        { shortDesc: { contains: search, mode: "insensitive" as const } },
        { description: { contains: search, mode: "insensitive" as const } },
        { tags: { has: search } },
      ],
    }),
  };

  const orderBy = (() => {
    switch (sort) {
      case "price_asc":
        return { price: "asc" as const };
      case "price_desc":
        return { price: "desc" as const };
      case "oldest":
        return { createdAt: "asc" as const };
      case "popular":
        return { enrollments: { _count: "desc" as const } };
      case "newest":
      default:
        return { createdAt: "desc" as const };
    }
  })();

  const skip = (page - 1) * pageSize;

  const [courses, total] = await Promise.all([
    prisma.course.findMany({
      where,
      orderBy,
      skip,
      take: pageSize,
      include: {
        mentor: {
          select: { id: true, name: true, image: true, email: true },
        },
        _count: {
          select: { enrollments: true, lessons: true },
        },
      },
    }),
    prisma.course.count({ where }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  const result: PaginatedResponse<(typeof courses)[0]> = {
    items: courses,
    total,
    page,
    pageSize,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };

  return result;
}

// ---------------------------------------------------------------------------
// getCourseBySlug
// ---------------------------------------------------------------------------

/**
 * Retrieves a single PUBLISHED course by slug, including all lessons
 * (ordered) and mentor info.
 *
 * Returns null if the course is not found or not yet published.
 *
 * @param slug - The course's URL slug
 */
export async function getCourseBySlug(slug: string) {
  const course = await prisma.course.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      mentor: {
        select: { id: true, name: true, image: true, email: true },
      },
      lessons: {
        orderBy: { order: "asc" },
      },
      _count: {
        select: { enrollments: true, lessons: true },
      },
    },
  });

  return course;
}

// ---------------------------------------------------------------------------
// getCourseById
// ---------------------------------------------------------------------------

/**
 * Retrieves a course by its database ID regardless of status.
 * Used in the mentor/admin edit pages.
 *
 * @param id - The course's CUID
 */
export async function getCourseById(id: string) {
  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      mentor: {
        select: { id: true, name: true, image: true, email: true },
      },
      lessons: {
        orderBy: { order: "asc" },
      },
      _count: {
        select: { enrollments: true, lessons: true },
      },
    },
  });

  return course;
}

// ---------------------------------------------------------------------------
// createCourse
// ---------------------------------------------------------------------------

/**
 * Creates a new course in DRAFT status.
 * Requires the caller to be authenticated with MENTOR or ADMIN role.
 *
 * The slug is auto-generated from the title and suffixed with a timestamp
 * to guarantee uniqueness.
 *
 * @param data - Course creation payload
 */
export async function createCourse(
  data: CreateCourseInput
): Promise<ApiResponse<{ id: string; slug: string }>> {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized." };
  }

  if (session.user.role !== "MENTOR" && session.user.role !== "ADMIN") {
    return { success: false, error: "Hanya mentor dan admin yang dapat membuat kursus." };
  }

  if (!data.title || data.title.trim().length < 5) {
    return { success: false, error: "Judul kursus minimal 5 karakter." };
  }

  if (data.price < 0) {
    return { success: false, error: "Harga tidak boleh negatif." };
  }

  // Generate a unique slug: base-slug + last 6 chars of timestamp
  const baseSlug = slugify(data.title);
  const uniqueSuffix = Date.now().toString(36).slice(-4);
  const slug = `${baseSlug}-${uniqueSuffix}`;

  // Ensure the mentor ID is the authenticated user (unless admin)
  const mentorId =
    session.user.role === "ADMIN" ? session.user.id : session.user.id;

  const course = await prisma.course.create({
    data: {
      slug,
      title: data.title.trim(),
      shortDesc: data.shortDesc.trim(),
      description: data.description.trim(),
      thumbnail: data.thumbnail,
      price: data.price,
      originalPrice: data.originalPrice,
      level: data.level as CourseLevel,
      totalDuration: data.totalDuration,
      tags: data.tags,
      status: "DRAFT",
      mentorId,
    },
    select: { id: true, slug: true },
  });

  return {
    success: true,
    data: { id: course.id, slug: course.slug },
    message: "Kursus berhasil dibuat sebagai draft.",
  };
}

// ---------------------------------------------------------------------------
// updateCourse
// ---------------------------------------------------------------------------

/**
 * Updates an existing course.
 * Mentors can only update their own courses; admins can update any course.
 *
 * @param id   - The course's CUID
 * @param data - Partial update payload
 */
export async function updateCourse(
  id: string,
  data: UpdateCourseInput
): Promise<ApiResponse<{ id: string }>> {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized." };
  }

  // Fetch existing course for ownership check
  const existing = await prisma.course.findUnique({
    where: { id },
    select: { mentorId: true },
  });

  if (!existing) {
    return { success: false, error: "Kursus tidak ditemukan." };
  }

  const isMentorOwner =
    session.user.role === "MENTOR" && existing.mentorId === session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  if (!isMentorOwner && !isAdmin) {
    return {
      success: false,
      error: "Kamu tidak memiliki izin untuk mengedit kursus ini.",
    };
  }

  // Build the update payload — only include provided fields
  const updateData: Record<string, unknown> = {};

  if (data.title !== undefined) updateData.title = data.title.trim();
  if (data.shortDesc !== undefined) updateData.shortDesc = data.shortDesc.trim();
  if (data.description !== undefined) updateData.description = data.description.trim();
  if (data.thumbnail !== undefined) updateData.thumbnail = data.thumbnail;
  if (data.price !== undefined) updateData.price = data.price;
  if (data.originalPrice !== undefined) updateData.originalPrice = data.originalPrice;
  if (data.level !== undefined) updateData.level = data.level as CourseLevel;
  if (data.totalDuration !== undefined) updateData.totalDuration = data.totalDuration;
  if (data.tags !== undefined) updateData.tags = data.tags;
  if (data.status !== undefined) updateData.status = data.status as CourseStatus;
  if (data.isFeatured !== undefined && isAdmin) updateData.isFeatured = data.isFeatured;

  await prisma.course.update({
    where: { id },
    data: updateData,
  });

  return {
    success: true,
    data: { id },
    message: "Kursus berhasil diperbarui.",
  };
}

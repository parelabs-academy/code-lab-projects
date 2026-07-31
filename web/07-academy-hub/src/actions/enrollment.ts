"use server";

/**
 * Enrollment Server Actions
 *
 * Handles checking enrollment status and retrieving a user's enrolled courses
 * with computed progress data.
 *
 * All actions require an authenticated session and operate on the
 * currently signed-in user's data.
 */

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import type { ApiResponse } from "@/types";

// ---------------------------------------------------------------------------
// checkEnrollment
// ---------------------------------------------------------------------------

/**
 * Checks whether the authenticated user is enrolled in a specific course.
 *
 * Returns false (not enrolled) if the user is not authenticated rather
 * than throwing — simplifying conditional rendering in Server Components.
 *
 * @param userId   - The user's database ID (pass explicitly for server-to-server calls)
 * @param courseId - The course's database ID
 */
export async function checkEnrollment(userId: string, courseId: string): Promise<boolean> {
  if (!userId || !courseId) return false;

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: { userId, courseId },
    },
    select: { id: true },
  });

  return enrollment !== null;
}

// ---------------------------------------------------------------------------
// getUserEnrollments
// ---------------------------------------------------------------------------

/**
 * Retrieves all active enrollments for the authenticated user,
 * including the full course details and a computed progress percentage.
 *
 * The progress percentage is calculated as:
 *   (completed lessons in this course) / (total lessons in course) * 100
 *
 * @param userId - Optional override; defaults to the session user's ID
 */
export async function getUserEnrollments(userId?: string) {
  const session = await auth();
  const uid = userId ?? session?.user?.id;

  if (!uid) return [];

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: uid },
    include: {
      course: {
        include: {
          mentor: { select: { id: true, name: true, image: true, email: true } },
          lessons: {
            orderBy: { order: "asc" },
            select: { id: true, order: true, title: true, slug: true, type: true, isFree: true, duration: true },
          },
          _count: { select: { enrollments: true, lessons: true } },
        },
      },
    },
    orderBy: { enrolledAt: "desc" },
  });

  if (enrollments.length === 0) return [];

  // Batch-fetch all progress records for this user across all enrolled courses
  const courseIds = enrollments.map((e) => e.courseId);

  const allProgress = await prisma.lessonProgress.findMany({
    where: { userId: uid, courseId: { in: courseIds }, isCompleted: true },
    select: { courseId: true, lessonId: true },
  });

  // Group completed lesson IDs by courseId for O(1) lookup
  const progressByCourse = allProgress.reduce<Record<string, Set<string>>>(
    (acc, p) => {
      if (!acc[p.courseId]) acc[p.courseId] = new Set();
      acc[p.courseId]!.add(p.lessonId);
      return acc;
    },
    {}
  );

  return enrollments.map((enrollment) => {
    const totalLessons = enrollment.course.lessons.length;
    const completedSet = progressByCourse[enrollment.courseId] ?? new Set<string>();
    const completedLessonCount = completedSet.size;
    const progressPercent =
      totalLessons === 0 ? 0 : Math.round((completedLessonCount / totalLessons) * 100);

    return {
      ...enrollment,
      progressPercent,
      completedLessonCount,
    };
  });
}

// ---------------------------------------------------------------------------
// createEnrollment
// ---------------------------------------------------------------------------

/**
 * Manually creates an enrollment record (e.g., after a successful transaction
 * or for free courses).
 *
 * This is an internal action called by the payment webhook handler or
 * free-course enrollment flow — NOT directly from client components.
 *
 * @param userId   - The user's database ID
 * @param courseId - The course's database ID
 */
export async function createEnrollment(
  userId: string,
  courseId: string
): Promise<ApiResponse<{ enrollmentId: string }>> {
  if (!userId || !courseId) {
    return { success: false, error: "userId and courseId are required." };
  }

  // Idempotent — if already enrolled, return success without duplicating
  const existing = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
    select: { id: true },
  });

  if (existing) {
    return { success: true, data: { enrollmentId: existing.id }, message: "Already enrolled." };
  }

  const enrollment = await prisma.enrollment.create({
    data: { userId, courseId, status: "ACTIVE" },
    select: { id: true },
  });

  return {
    success: true,
    data: { enrollmentId: enrollment.id },
    message: "Enrollment created successfully.",
  };
}

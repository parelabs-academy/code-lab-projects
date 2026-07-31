import * as React from "react";
import Link from "next/link";
import { Clock, BookOpen, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";
import { Progress } from "@/components/ui/Progress";
import { ProgressRing } from "@/components/course/ProgressRing";
import { LevelBadge } from "@/components/course/LevelBadge";
import type { EnrollmentWithCourse } from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface EnrolledCourseCardProps {
  enrollment: EnrollmentWithCourse;
  currentLessonSlug?: string; // to build learn URL
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function EnrolledCourseCard({
  enrollment,
  currentLessonSlug,
  className,
}: EnrolledCourseCardProps) {
  const { course, progressPercent, completedLessonCount } = enrollment;
  const totalLessons = course._count.lessons;
  const lastAccessed = enrollment.enrolledAt; // fallback to enrolled date

  // Find the first uncompleted lesson slug for "Lanjut Belajar"
  const learnLessonSlug =
    currentLessonSlug ??
    (course.lessons.length > 0 ? course.lessons[0]!.slug : "intro");

  return (
    <div
      className={cn(
        "rounded-2xl border border-gray-200 bg-white overflow-hidden",
        "shadow-sm hover:shadow-md transition-all duration-200",
        className,
      )}
    >
      {/* Thumbnail */}
      <div className="relative h-36 overflow-hidden bg-gray-100">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={`Thumbnail kursus ${course.title}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600">
            <BookOpen className="h-10 w-10 text-white/80" aria-hidden="true" />
          </div>
        )}
        {/* Progress ring overlay */}
        <div className="absolute bottom-3 right-3">
          <ProgressRing value={progressPercent} size={48} strokeWidth={4} />
        </div>
        {/* Level badge */}
        <div className="absolute top-3 left-3">
          <LevelBadge level={course.level} />
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">
          {course.title}
        </h3>

        {/* Progress bar */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-gray-500">
              {completedLessonCount}/{totalLessons} pelajaran selesai
            </span>
            <span className="text-xs font-semibold text-blue-600">
              {progressPercent}%
            </span>
          </div>
          <Progress value={progressPercent} size="sm" />
        </div>

        {/* Last accessed */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Terakhir diakses {formatRelativeTime(lastAccessed)}
          </span>
        </div>

        {/* CTA */}
        <Link
          href={ROUTES.STUDENT.LEARN(course.slug, learnLessonSlug)}
          className="w-full"
        >
          <button
            className={cn(
              "w-full flex items-center justify-center gap-2",
              "rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white",
              "hover:bg-blue-700 transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
            )}
          >
            <PlayCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {progressPercent === 0 ? "Mulai Belajar" : "Lanjut Belajar"}
          </button>
        </Link>
      </div>
    </div>
  );
}

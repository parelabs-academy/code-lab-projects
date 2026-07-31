import * as React from "react";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/ui/EmptyState";
import { CourseCard } from "./CourseCard";
import { CourseSkeleton } from "./CourseSkeleton";
import type { CourseCard as CourseCardType } from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CourseGridProps {
  courses: CourseCardType[];
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CourseGrid({
  courses,
  isLoading = false,
  emptyMessage = "Belum ada kursus yang tersedia.",
  className,
}: CourseGridProps) {
  if (isLoading) {
    return (
      <div
        className={cn(
          "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6",
          className,
        )}
        aria-busy="true"
        aria-label="Memuat kursus..."
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <CourseSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen className="h-16 w-16" />}
        title="Tidak ada kursus"
        description={emptyMessage}
        className={className}
      />
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6",
        className,
      )}
    >
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </div>
  );
}

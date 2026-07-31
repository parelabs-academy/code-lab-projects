import * as React from "react";
import { X, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRupiah } from "@/lib/utils";
import { LevelBadge } from "@/components/course/LevelBadge";
import type { CourseCard } from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CartCourseItemProps {
  course: CourseCard;
  onRemove?: () => void;
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CartCourseItem({
  course,
  onRemove,
  className,
}: CartCourseItemProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4",
        className,
      )}
    >
      {/* Thumbnail */}
      <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={`Thumbnail ${course.title}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-blue-50">
            <BookOpen className="h-6 w-6 text-blue-300" aria-hidden="true" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <LevelBadge level={course.level} />
            <h3 className="mt-1 text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">
              {course.title}
            </h3>
            <p className="mt-0.5 text-xs text-gray-500 truncate">
              oleh {course.mentor.name}
            </p>
          </div>

          {/* Remove button */}
          {onRemove && (
            <button
              onClick={onRemove}
              aria-label={`Hapus ${course.title} dari keranjang`}
              className={cn(
                "shrink-0 p-1 rounded-lg text-gray-400",
                "hover:bg-red-50 hover:text-red-500 transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400",
              )}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Price */}
        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm font-bold text-blue-600">
            {formatRupiah(course.price)}
          </span>
          {course.originalPrice && course.originalPrice > course.price && (
            <span className="text-xs text-gray-400 line-through">
              {formatRupiah(course.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

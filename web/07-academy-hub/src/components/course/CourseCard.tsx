import * as React from "react";
import Link from "next/link";
import { Clock, BookOpen, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRupiah } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { LevelBadge } from "./LevelBadge";
import type { CourseCard as CourseCardType } from "@/types";

// ─── Thumbnail Fallback Gradients ─────────────────────────────────────────────

const LEVEL_GRADIENTS = {
  BEGINNER: "from-green-400 to-emerald-600",
  INTERMEDIATE: "from-yellow-400 to-orange-500",
  ADVANCED: "from-red-400 to-rose-600",
} as const;

// ─── Star Rating (static display) ────────────────────────────────────────────

function StarRating({ rating }: { rating: number }) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;

  return (
    <div
      className="flex items-center gap-1"
      aria-label={`Rating ${rating} dari 5`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            "h-3.5 w-3.5",
            i < fullStars
              ? "fill-amber-400 text-amber-400"
              : i === fullStars && hasHalf
                ? "fill-amber-200 text-amber-400"
                : "fill-gray-200 text-gray-200",
          )}
          aria-hidden="true"
        />
      ))}
      <span className="ml-0.5 text-xs font-medium text-gray-600">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

export interface CourseCardProps {
  course: CourseCardType;
  rating?: number;
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CourseCard({ course, rating = 4.5, className }: CourseCardProps) {
  const durationHours = Math.floor(course.totalDuration / 60);
  const durationMins = course.totalDuration % 60;
  const durationLabel =
    durationHours > 0
      ? `${durationHours}j ${durationMins > 0 ? `${durationMins}m` : ""}`.trim()
      : `${durationMins}m`;

  return (
    <article
      className={cn(
        "group flex flex-col rounded-xl border border-gray-200 bg-white overflow-hidden",
        "shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5",
        className,
      )}
    >
      {/* Thumbnail */}
      <div className="relative h-44 overflow-hidden bg-gray-100">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={`Thumbnail kursus ${course.title}`}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className={cn(
              "h-full w-full bg-gradient-to-br flex items-center justify-center",
              LEVEL_GRADIENTS[course.level],
            )}
            aria-hidden="true"
          >
            <BookOpen className="h-12 w-12 text-white/80" />
          </div>
        )}
        {/* Level badge overlay */}
        <div className="absolute top-3 left-3">
          <LevelBadge level={course.level} />
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4 gap-3">
        {/* Title */}
        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">
          {course.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
          {course.shortDesc}
        </p>

        {/* Mentor */}
        <div className="flex items-center gap-2">
          <Avatar
            src={course.mentor.image}
            name={course.mentor.name ?? "Mentor"}
            size="sm"
          />
          <span className="text-xs text-gray-600 truncate">
            {course.mentor.name}
          </span>
        </div>

        {/* Rating */}
        <StarRating rating={rating} />

        {/* Meta pills */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 rounded-full px-2 py-0.5">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {durationLabel}
          </span>
          <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 rounded-full px-2 py-0.5">
            <BookOpen className="h-3 w-3" aria-hidden="true" />
            {course._count.lessons} pelajaran
          </span>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Price */}
        <div className="flex items-end gap-2 flex-wrap">
          <span className="text-base font-bold text-blue-600">
            {formatRupiah(course.price)}
          </span>
          {course.originalPrice && course.originalPrice > course.price && (
            <span className="text-sm text-gray-400 line-through">
              {formatRupiah(course.originalPrice)}
            </span>
          )}
        </div>

        {/* CTA */}
        <Link href={ROUTES.COURSE(course.slug)} className="w-full">
          <Button variant="primary" size="sm" className="w-full">
            Lihat Kursus
          </Button>
        </Link>
      </div>
    </article>
  );
}

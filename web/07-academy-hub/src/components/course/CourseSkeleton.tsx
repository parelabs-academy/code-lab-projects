import * as React from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

// ─── Component ────────────────────────────────────────────────────────────────

export function CourseSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm",
        className,
      )}
      aria-hidden="true"
    >
      {/* Thumbnail */}
      <Skeleton className="h-44 w-full rounded-none" />

      {/* Body */}
      <div className="flex flex-col p-4 gap-3">
        {/* Badge */}
        <Skeleton className="h-5 w-20 rounded-full" />
        {/* Title */}
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        {/* Description */}
        <div className="flex flex-col gap-1">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
        </div>
        {/* Mentor */}
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 rounded-full shrink-0" />
          <Skeleton className="h-3 w-24" />
        </div>
        {/* Stars */}
        <Skeleton className="h-3.5 w-28" />
        {/* Meta pills */}
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        {/* Price */}
        <Skeleton className="h-6 w-32 mt-1" />
        {/* Button */}
        <Skeleton className="h-9 w-full rounded-lg mt-1" />
      </div>
    </div>
  );
}

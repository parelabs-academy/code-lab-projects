import * as React from "react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProgressSize = "sm" | "md" | "lg";

export interface ProgressProps {
  value: number; // 0-100
  label?: string;
  showValue?: boolean;
  color?: string;
  size?: ProgressSize;
  animated?: boolean;
  className?: string;
}

// ─── Size Maps ────────────────────────────────────────────────────────────────

const trackSizeClasses: Record<ProgressSize, string> = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
};

// ─── Component ────────────────────────────────────────────────────────────────

export function Progress({
  value,
  label,
  showValue = false,
  color = "bg-blue-600",
  size = "md",
  animated = false,
  className,
}: ProgressProps) {
  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div className={cn("w-full", className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <span className="text-sm font-medium text-gray-700">{label}</span>
          )}
          {showValue && (
            <span className="text-sm font-medium text-gray-700 ml-auto">
              {Math.round(clampedValue)}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? `Progress: ${clampedValue}%`}
        className={cn(
          "w-full overflow-hidden rounded-full bg-gray-200",
          trackSizeClasses[size],
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            color,
            animated && "animate-pulse",
          )}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    </div>
  );
}

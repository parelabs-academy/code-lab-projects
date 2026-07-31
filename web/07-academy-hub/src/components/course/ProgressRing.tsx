import * as React from "react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProgressRingProps {
  value: number; // 0-100
  size?: number; // px, default 64
  strokeWidth?: number; // default 6
  color?: string; // stroke color class or CSS color, default blue
  trackColor?: string;
  label?: string;
  showValue?: boolean;
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ProgressRing({
  value,
  size = 64,
  strokeWidth = 6,
  color = "#3b82f6",
  trackColor = "#e5e7eb",
  label,
  showValue = true,
  className,
}: ProgressRingProps) {
  const clampedValue = Math.min(100, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clampedValue / 100) * circumference;

  return (
    <div
      role="img"
      aria-label={
        label
          ? `${label}: ${Math.round(clampedValue)}%`
          : `Progress: ${Math.round(clampedValue)}%`
      }
      className={cn("relative inline-flex items-center justify-center shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.5s ease-out" }}
        />
      </svg>

      {/* Center label */}
      {showValue && (
        <span
          className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-gray-700"
          aria-hidden="true"
          style={{ fontSize: Math.max(10, size * 0.22) }}
        >
          {Math.round(clampedValue)}%
        </span>
      )}
    </div>
  );
}

import * as React from "react";
import { Badge } from "@/components/ui/Badge";
import type { BadgeVariant } from "@/components/ui/Badge";
import type { CourseLevel } from "@/types";

// ─── Config ───────────────────────────────────────────────────────────────────

const LEVEL_CONFIG: Record<
  CourseLevel,
  { label: string; variant: BadgeVariant }
> = {
  BEGINNER: { label: "Pemula", variant: "success" },
  INTERMEDIATE: { label: "Menengah", variant: "warning" },
  ADVANCED: { label: "Mahir", variant: "danger" },
};

// ─── Component ────────────────────────────────────────────────────────────────

export interface LevelBadgeProps {
  level: CourseLevel;
  className?: string;
}

export function LevelBadge({ level, className }: LevelBadgeProps) {
  const { label, variant } = LEVEL_CONFIG[level];
  return (
    <Badge variant={variant} size="sm" className={className}>
      {label}
    </Badge>
  );
}

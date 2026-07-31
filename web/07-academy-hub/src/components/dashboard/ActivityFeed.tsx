import * as React from "react";
import {
  BookOpen,
  CheckCircle2,
  Star,
  ShoppingBag,
  Gift,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ActivityType =
  | "enrollment"
  | "completion"
  | "points_earn"
  | "points_redeem"
  | "purchase";

export interface ActivityItem {
  id: string;
  type: ActivityType;
  description: string;
  createdAt: Date | string;
  user?: {
    id: string;
    name: string | null;
    image?: string | null;
  };
}

export interface ActivityFeedProps {
  items: ActivityItem[];
  emptyMessage?: string;
  className?: string;
}

// ─── Icon Map ─────────────────────────────────────────────────────────────────

const ACTIVITY_ICON: Record<
  ActivityType,
  { icon: React.ElementType; bg: string; color: string }
> = {
  enrollment: { icon: BookOpen, bg: "bg-blue-50", color: "text-blue-600" },
  completion: { icon: CheckCircle2, bg: "bg-green-50", color: "text-green-600" },
  points_earn: { icon: Star, bg: "bg-amber-50", color: "text-amber-600" },
  points_redeem: { icon: Gift, bg: "bg-purple-50", color: "text-purple-600" },
  purchase: { icon: ShoppingBag, bg: "bg-rose-50", color: "text-rose-600" },
};

// ─── Component ────────────────────────────────────────────────────────────────

export function ActivityFeed({
  items,
  emptyMessage = "Belum ada aktivitas.",
  className,
}: ActivityFeedProps) {
  if (items.length === 0) {
    return (
      <p className={cn("text-sm text-gray-500 py-6 text-center", className)}>
        {emptyMessage}
      </p>
    );
  }

  return (
    <ol
      className={cn("flex flex-col divide-y divide-gray-100", className)}
      aria-label="Feed aktivitas"
    >
      {items.map((item) => {
        const { icon: Icon, bg, color } = ACTIVITY_ICON[item.type];
        const userName = item.user?.name ?? "Pengguna";

        return (
          <li key={item.id} className="flex items-start gap-3 py-3">
            {/* User avatar or activity icon */}
            {item.user ? (
              <Avatar
                src={item.user.image}
                name={userName}
                size="sm"
                className="shrink-0 mt-0.5"
              />
            ) : (
              <div
                className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                  bg,
                )}
                aria-hidden="true"
              >
                <Icon className={cn("h-4 w-4", color)} />
              </div>
            )}

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700 leading-snug">
                {item.user && (
                  <span className="font-semibold text-gray-900">
                    {userName}{" "}
                  </span>
                )}
                {item.description}
              </p>
              <time
                dateTime={
                  typeof item.createdAt === "string"
                    ? item.createdAt
                    : item.createdAt.toISOString()
                }
                className="text-xs text-gray-400 mt-0.5"
              >
                {formatRelativeTime(item.createdAt)}
              </time>
            </div>

            {/* Type icon (when user shown) */}
            {item.user && (
              <div
                className={cn(
                  "h-7 w-7 rounded-full flex items-center justify-center shrink-0",
                  bg,
                )}
                aria-hidden="true"
              >
                <Icon className={cn("h-3.5 w-3.5", color)} />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

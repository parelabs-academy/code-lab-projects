import * as React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

export type StatsCardColor = "blue" | "green" | "amber" | "purple" | "rose";

export interface StatsCardTrend {
  value: number; // absolute or percent
  isPercent?: boolean;
  direction: "up" | "down" | "neutral";
  label?: string; // e.g. "vs bulan lalu"
}

export interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  trend?: StatsCardTrend;
  color?: StatsCardColor;
  className?: string;
}

// ─── Color Maps ───────────────────────────────────────────────────────────────

const iconBgMap: Record<StatsCardColor, string> = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-green-50 text-green-600",
  amber: "bg-amber-50 text-amber-600",
  purple: "bg-purple-50 text-purple-600",
  rose: "bg-rose-50 text-rose-600",
};

// ─── Component ────────────────────────────────────────────────────────────────

export function StatsCard({
  icon,
  label,
  value,
  trend,
  color = "blue",
  className,
}: StatsCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-gray-200 bg-white p-5 flex flex-col gap-4",
        "shadow-sm",
        className,
      )}
    >
      {/* Icon + label row */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <div
          className={cn(
            "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
            iconBgMap[color],
          )}
          aria-hidden="true"
        >
          {icon}
        </div>
      </div>

      {/* Value */}
      <div>
        <p className="text-2xl font-bold text-gray-900 tabular-nums">{value}</p>

        {/* Trend */}
        {trend && (
          <div className="flex items-center gap-1 mt-1">
            {trend.direction === "up" ? (
              <TrendingUp
                className="h-3.5 w-3.5 text-green-500 shrink-0"
                aria-hidden="true"
              />
            ) : trend.direction === "down" ? (
              <TrendingDown
                className="h-3.5 w-3.5 text-red-500 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <Minus
                className="h-3.5 w-3.5 text-gray-400 shrink-0"
                aria-hidden="true"
              />
            )}
            <span
              className={cn(
                "text-xs font-medium",
                trend.direction === "up"
                  ? "text-green-600"
                  : trend.direction === "down"
                    ? "text-red-600"
                    : "text-gray-500",
              )}
            >
              {trend.direction !== "neutral" && (
                <>
                  {trend.direction === "up" ? "+" : "-"}
                  {trend.value}
                  {trend.isPercent ? "%" : ""}
                </>
              )}
              {trend.label && (
                <span className="text-gray-400 font-normal ml-1">
                  {trend.label}
                </span>
              )}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

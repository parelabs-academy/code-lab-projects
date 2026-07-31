"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PointsOption {
  points: number; // 0 means no discount
  discountPercent: number;
  label: string;
}

const POINTS_OPTIONS: PointsOption[] = [
  { points: 0, discountPercent: 0, label: "Tidak pakai poin" },
  { points: 100, discountPercent: 5, label: "100 Poin = Diskon 5%" },
  { points: 200, discountPercent: 10, label: "200 Poin = Diskon 10%" },
  { points: 300, discountPercent: 15, label: "300 Poin = Diskon 15%" },
];

export interface PointsRedemptionProps {
  balance: number; // user's current points balance
  selectedPoints: number; // currently selected points value
  onSelect: (_points: number, _discountPercent: number) => void;
  coursePrice: number; // to display real-time discount amount
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function PointsRedemption({
  balance,
  selectedPoints,
  onSelect,
  coursePrice,
  className,
}: PointsRedemptionProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-gray-200 bg-white p-5",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
          <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
          Gunakan Poin
        </h3>
        <span className="text-sm font-bold text-amber-600">
          {balance.toLocaleString("id-ID")} poin
        </span>
      </div>

      {/* Options */}
      <fieldset>
        <legend className="sr-only">Pilih jumlah poin yang ingin ditukarkan</legend>
        <div className="flex flex-col gap-2">
          {POINTS_OPTIONS.map((option) => {
            const isDisabled = option.points > balance;
            const isSelected = selectedPoints === option.points;
            const discountAmount = Math.round(
              (coursePrice * option.discountPercent) / 100,
            );

            return (
              <label
                key={option.points}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-3 cursor-pointer",
                  "transition-colors duration-150",
                  isSelected
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50",
                  isDisabled && "opacity-50 cursor-not-allowed",
                )}
              >
                <input
                  type="radio"
                  name="points-redemption"
                  value={option.points}
                  checked={isSelected}
                  disabled={isDisabled}
                  onChange={() => {
                    if (!isDisabled) {
                      onSelect(option.points, option.discountPercent);
                    }
                  }}
                  className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  aria-label={option.label}
                />

                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      "text-sm font-medium",
                      isSelected ? "text-blue-700" : "text-gray-700",
                    )}
                  >
                    {option.label}
                  </p>
                  {option.discountPercent > 0 && discountAmount > 0 && (
                    <p className="text-xs text-green-600 mt-0.5">
                      Hemat Rp {discountAmount.toLocaleString("id-ID")}
                    </p>
                  )}
                  {isDisabled && option.points > 0 && (
                    <p className="text-xs text-red-400 mt-0.5">
                      Poin tidak cukup
                    </p>
                  )}
                </div>

                {isSelected && option.discountPercent > 0 && (
                  <span className="shrink-0 text-xs font-bold text-blue-700 bg-blue-100 rounded-full px-2 py-0.5">
                    -{option.discountPercent}%
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

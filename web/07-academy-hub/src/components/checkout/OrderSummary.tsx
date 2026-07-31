"use client";

import * as React from "react";
import { ShieldCheck, Lock, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRupiah } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import type { CourseCard } from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface OrderSummaryProps {
  courses: CourseCard[];
  discountAmount: number; // in rupiah
  pointsRedeemed: number;
  onPay: () => void;
  isPaying?: boolean;
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function OrderSummary({
  courses,
  discountAmount,
  pointsRedeemed,
  onPay,
  isPaying = false,
  className,
}: OrderSummaryProps) {
  const subtotal = courses.reduce((sum, c) => sum + c.price, 0);
  const total = Math.max(0, subtotal - discountAmount);

  return (
    <div
      className={cn(
        "rounded-2xl border border-gray-200 bg-white p-6 flex flex-col gap-5",
        className,
      )}
    >
      <h2 className="text-lg font-semibold text-gray-900">Ringkasan Pesanan</h2>

      {/* Course list */}
      <ul className="flex flex-col gap-2.5" aria-label="Kursus dalam pesanan">
        {courses.map((course) => (
          <li
            key={course.id}
            className="flex items-start justify-between gap-3"
          >
            <span className="text-sm text-gray-700 line-clamp-2 flex-1">
              {course.title}
            </span>
            <span className="text-sm font-medium text-gray-900 shrink-0">
              {formatRupiah(course.price)}
            </span>
          </li>
        ))}
      </ul>

      {/* Divider */}
      <div className="border-t border-gray-100" />

      {/* Calculations */}
      <dl className="flex flex-col gap-2">
        <div className="flex justify-between text-sm">
          <dt className="text-gray-600">Subtotal</dt>
          <dd className="font-medium text-gray-900">{formatRupiah(subtotal)}</dd>
        </div>

        {discountAmount > 0 && (
          <div className="flex justify-between text-sm">
            <dt className="text-gray-600">
              Diskon Poin
              {pointsRedeemed > 0 && (
                <span className="ml-1 text-xs text-blue-600">
                  ({pointsRedeemed} pts)
                </span>
              )}
            </dt>
            <dd className="font-medium text-green-600">
              -{formatRupiah(discountAmount)}
            </dd>
          </div>
        )}

        <div className="flex justify-between text-base font-bold border-t border-gray-100 pt-2 mt-1">
          <dt className="text-gray-900">Total</dt>
          <dd className="text-blue-600">{formatRupiah(total)}</dd>
        </div>
      </dl>

      {/* Pay button */}
      <Button
        variant="primary"
        size="lg"
        className="w-full"
        onClick={onPay}
        isLoading={isPaying}
        aria-label={`Bayar sekarang ${formatRupiah(total)}`}
      >
        Bayar Sekarang
      </Button>

      {/* Trust badges */}
      <div className="flex flex-col gap-2 mt-1">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <ShieldCheck
            className="h-4 w-4 text-green-500 shrink-0"
            aria-hidden="true"
          />
          <span>Pembayaran 100% aman dan terenkripsi</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Lock
            className="h-4 w-4 text-blue-500 shrink-0"
            aria-hidden="true"
          />
          <span>Diproses melalui Midtrans Payment Gateway</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <CreditCard
            className="h-4 w-4 text-gray-400 shrink-0"
            aria-hidden="true"
          />
          <span>Mendukung transfer bank, kartu kredit, e-wallet</span>
        </div>
      </div>
    </div>
  );
}

import * as React from "react";
import Link from "next/link";
import { Star, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import type { PointLedger } from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PointsWidgetProps {
  balance: number;
  totalEarned: number;
  totalRedeemed: number;
  recentTransactions: PointLedger[];
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function PointsWidget({
  balance,
  totalEarned,
  totalRedeemed,
  recentTransactions,
  className,
}: PointsWidgetProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-gray-200 bg-white p-6 flex flex-col gap-5",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">Poin Saya</h3>
        <Star className="h-5 w-5 text-amber-500" aria-hidden="true" />
      </div>

      {/* Balance */}
      <div className="text-center py-2">
        <p
          className="text-4xl font-bold text-gray-900 tabular-nums"
          aria-label={`Saldo poin: ${balance.toLocaleString("id-ID")}`}
        >
          {balance.toLocaleString("id-ID")}
        </p>
        <p className="text-sm text-gray-500 mt-1">Poin tersedia</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-green-50 p-3 text-center">
          <p className="text-xs text-green-600 font-medium mb-1">Total Diperoleh</p>
          <p className="text-lg font-bold text-green-700 tabular-nums">
            {totalEarned.toLocaleString("id-ID")}
          </p>
        </div>
        <div className="rounded-xl bg-purple-50 p-3 text-center">
          <p className="text-xs text-purple-600 font-medium mb-1">Total Ditukar</p>
          <p className="text-lg font-bold text-purple-700 tabular-nums">
            {totalRedeemed.toLocaleString("id-ID")}
          </p>
        </div>
      </div>

      {/* Recent transactions */}
      {recentTransactions.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Transaksi Terbaru
          </h4>
          <ul className="flex flex-col gap-2">
            {recentTransactions.slice(0, 5).map((tx) => (
              <li
                key={tx.id}
                className="flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {tx.type === "EARNED" ? (
                    <ArrowUpCircle
                      className="h-4 w-4 text-green-500 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <ArrowDownCircle
                      className="h-4 w-4 text-purple-500 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="text-xs text-gray-600 truncate">
                    {tx.reason}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      tx.type === "EARNED" ? "text-green-600" : "text-purple-600",
                    )}
                  >
                    {tx.type === "EARNED" ? "+" : "-"}
                    {tx.points}
                  </span>
                  <p className="text-xs text-gray-400">
                    {formatRelativeTime(tx.createdAt)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* CTA */}
      <Link href={ROUTES.STUDENT.POINTS}>
        <Button variant="outline" size="sm" className="w-full">
          Lihat Semua Transaksi Poin
        </Button>
      </Link>
    </div>
  );
}

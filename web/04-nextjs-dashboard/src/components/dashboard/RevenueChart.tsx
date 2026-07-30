"use client";

import { useState } from "react";
import type { MonthlyRevenue } from "@/types";

interface RevenueChartProps {
  data: MonthlyRevenue[];
}

function formatRupiahShort(value: number): string {
  if (value >= 1_000_000_000) return `Rp ${(value / 1_000_000_000).toFixed(1)}M`;
  if (value >= 1_000_000) return `Rp ${(value / 1_000_000).toFixed(0)}jt`;
  return `Rp ${(value / 1_000).toFixed(0)}rb`;
}

export function RevenueChart({ data }: RevenueChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);

  const maxRevenue = Math.max(...data.map((d) => d.revenue));
  const maxOrders = Math.max(...data.map((d) => d.orders));
  const totalRevenue = data.reduce((s, d) => s + d.revenue, 0);
  const totalOrders = data.reduce((s, d) => s + d.orders, 0);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">
            Pendapatan & Pesanan
          </h2>
          <p className="text-sm text-gray-400">Januari – Desember 2024</p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-blue-500" />
            <span className="text-gray-500">Pendapatan</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />
            <span className="text-gray-500">Pesanan</span>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="mb-6 flex gap-6">
        <div>
          <p className="text-xs text-gray-400">Total Pendapatan</p>
          <p className="text-xl font-bold text-gray-900">
            {formatRupiahShort(totalRevenue)}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Total Pesanan</p>
          <p className="text-xl font-bold text-gray-900">
            {totalOrders.toLocaleString("id-ID")}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="relative">
        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 flex h-48 flex-col justify-between pb-6">
          {[100, 75, 50, 25, 0].map((pct) => (
            <span key={pct} className="text-right text-xs text-gray-300 w-10">
              {formatRupiahShort((maxRevenue * pct) / 100)}
            </span>
          ))}
        </div>

        {/* Grid + bars */}
        <div className="ml-12">
          {/* Horizontal grid lines */}
          <div className="relative mb-1 h-48">
            {[0, 25, 50, 75, 100].map((pct) => (
              <div
                key={pct}
                className="absolute left-0 right-0 border-t border-gray-100"
                style={{ top: `${100 - pct}%` }}
              />
            ))}

            {/* Bars */}
            <div className="absolute inset-0 flex items-end gap-1">
              {data.map((d, i) => {
                const revHeight = (d.revenue / maxRevenue) * 100;
                const ordDot = (d.orders / maxOrders) * 100;
                const isHov = hovered === i;

                return (
                  <div
                    key={d.month}
                    className="group relative flex flex-1 flex-col items-center justify-end h-full"
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    {/* Tooltip */}
                    {isHov && (
                      <div className="absolute bottom-full mb-2 z-10 min-w-[130px] rounded-lg border border-gray-200 bg-white p-2.5 shadow-lg text-xs">
                        <p className="font-semibold text-gray-800 mb-1">
                          {d.month} 2024
                        </p>
                        <p className="text-blue-600">
                          {formatRupiahShort(d.revenue)}
                        </p>
                        <p className="text-orange-500">
                          {d.orders} pesanan
                        </p>
                      </div>
                    )}

                    {/* Revenue bar */}
                    <div
                      className={`w-full rounded-t-md transition-all duration-200 ${
                        isHov ? "bg-blue-600" : "bg-blue-400"
                      }`}
                      style={{ height: `${revHeight}%` }}
                    />

                    {/* Order dot marker — positioned absolutely relative to bar height */}
                    <div
                      className="absolute w-2.5 h-2.5 rounded-full bg-orange-400 border-2 border-white shadow-sm transition-transform duration-200 group-hover:scale-125"
                      style={{ bottom: `${ordDot}%` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* X-axis labels */}
          <div className="flex gap-1">
            {data.map((d) => (
              <div
                key={d.month}
                className="flex-1 text-center text-xs text-gray-400 pt-2"
              >
                {d.month}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

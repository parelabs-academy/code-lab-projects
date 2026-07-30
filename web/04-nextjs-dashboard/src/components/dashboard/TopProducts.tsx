import type { Product } from "@/types";
import { formatRupiah } from "@/lib/data";
import Link from "next/link";

interface TopProductsProps {
  products: Product[];
}

export function TopProducts({ products }: TopProductsProps) {
  const maxRevenue = Math.max(...products.map((p) => p.revenue));

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
        <h2 className="font-semibold text-gray-900">Top Produk</h2>
        <Link
          href="/dashboard/products"
          className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
        >
          Lihat semua →
        </Link>
      </div>

      {/* List */}
      <ul className="divide-y divide-gray-100 px-5">
        {products.map((product, index) => {
          const barWidth = (product.revenue / maxRevenue) * 100;
          return (
            <li key={product.id} className="py-3.5">
              <div className="flex items-start justify-between gap-3">
                {/* Rank + name */}
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded text-xs font-bold text-gray-400 bg-gray-50">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {product.name}
                    </p>
                    <p className="text-xs text-gray-400">{product.category}</p>
                  </div>
                </div>

                {/* Trend + revenue */}
                <div className="flex-shrink-0 text-right">
                  <span
                    className={`text-xs font-semibold ${
                      product.trend === "up"
                        ? "text-green-600"
                        : product.trend === "down"
                        ? "text-red-500"
                        : "text-gray-400"
                    }`}
                  >
                    {product.trend === "up"
                      ? "↑"
                      : product.trend === "down"
                      ? "↓"
                      : "→"}{" "}
                    {product.trendPercent}%
                  </span>
                  <p className="text-xs font-semibold text-gray-700">
                    {product.sold} terjual
                  </p>
                </div>
              </div>

              {/* Revenue bar */}
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-blue-400 transition-all duration-500"
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              <p className="mt-1 text-right text-xs text-gray-400">
                {formatRupiah(product.revenue)}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import type { Metadata } from "next";
import { getTopProducts, getRevenueByMonth, formatRupiah } from "@/lib/data";

export const metadata: Metadata = { title: "Produk" };

export default function ProductsPage() {
  const products = getTopProducts();
  const revenueData = getRevenueByMonth();
  const totalRevenue = revenueData.reduce((sum, m) => sum + m.revenue, 0);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Performa Produk</h1>
        <p className="mt-1 text-sm text-gray-500">
          Analisis penjualan dan performa produk terlaris Anda.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Produk Aktif</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">248</p>
          <p className="mt-1 text-xs text-green-600 font-medium">↑ 12 produk baru bulan ini</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Unit Terjual</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {products.reduce((s, p) => s + p.sold, 0).toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-green-600 font-medium">↑ 8.4% vs bulan lalu</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Pendapatan dari Top 5</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            Rp {(products.reduce((s, p) => s + p.revenue, 0) / 1_000_000_000).toFixed(1)}M
          </p>
          <p className="mt-1 text-xs text-gray-400 font-medium">
            {((products.reduce((s, p) => s + p.revenue, 0) / totalRevenue) * 100).toFixed(0)}% dari total pendapatan
          </p>
        </div>
      </div>

      {/* Product table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="font-semibold text-gray-900">Top 5 Produk Terlaris</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Peringkat
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Produk
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Kategori
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Unit Terjual
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Pendapatan
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Tren
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Kontribusi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {products.map((product, index) => {
                const contribution =
                  (product.revenue /
                    products.reduce((s, p) => s + p.revenue, 0)) *
                  100;
                return (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${
                          index === 0
                            ? "bg-yellow-100 text-yellow-700"
                            : index === 1
                            ? "bg-gray-100 text-gray-600"
                            : index === 2
                            ? "bg-orange-100 text-orange-600"
                            : "bg-gray-50 text-gray-400"
                        }`}
                      >
                        {index + 1}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-900">
                        {product.name}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-semibold text-gray-900">
                      {product.sold.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-semibold text-gray-900">
                      {formatRupiah(product.revenue)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 text-sm font-semibold ${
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
                          : "→"}
                        {product.trendPercent}%
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-blue-500"
                            style={{ width: `${contribution}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500">
                          {contribution.toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

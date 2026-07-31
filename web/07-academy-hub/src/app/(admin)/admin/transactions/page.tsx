import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin — Transaksi" };

interface PageProps {
  searchParams: Promise<{ status?: string; page?: string }>;
}

const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
  { value: "", label: "Semua" },
  { value: "PENDING", label: "Menunggu" },
  { value: "SUCCESS", label: "Berhasil" },
  { value: "FAILED", label: "Gagal" },
  { value: "EXPIRED", label: "Expired" },
  { value: "REFUNDED", label: "Refund" },
];

const STATUS_BADGE: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  SUCCESS: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-600",
  EXPIRED: "bg-slate-100 text-slate-500",
  REFUNDED: "bg-purple-100 text-purple-700",
};

export default async function AdminTransactionsPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const statusFilter = params.status ?? "";
  const page = Math.max(1, parseInt(params.page ?? "1", 10));

  const where = statusFilter
    ? { status: statusFilter as "PENDING" | "SUCCESS" | "FAILED" | "EXPIRED" | "REFUNDED" }
    : {};

  const [transactions, total, totalRevenue] = await Promise.all([
    prisma.transaction.findMany({
      where,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        course: { select: { title: true, slug: true } },
      },
    }),
    prisma.transaction.count({ where }),
    prisma.transaction.aggregate({
      where: { status: "SUCCESS" },
      _sum: { amount: true },
    }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  function buildUrl(overrides: Record<string, string | number>) {
    const p = new URLSearchParams();
    if (statusFilter) p.set("status", statusFilter);
    if (page > 1) p.set("page", String(page));
    Object.entries(overrides).forEach(([k, v]) => {
      if (v) p.set(k, String(v));
      else p.delete(k);
    });
    return `/admin/transactions${p.toString() ? `?${p.toString()}` : ""}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Manajemen Transaksi
          </h1>
          <p className="mt-1 text-slate-500">{total} transaksi ditemukan</p>
        </div>

        {/* Total revenue summary */}
        <div className="rounded-2xl bg-green-50 px-5 py-3 text-right">
          <p className="text-xs font-medium text-green-600">Total Revenue</p>
          <p className="text-xl font-bold text-green-700">
            {formatRupiah(totalRevenue._sum.amount ?? 0)}
          </p>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.map((opt) => (
          <a
            key={opt.value}
            href={buildUrl({ status: opt.value, page: "1" })}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              statusFilter === opt.value
                ? "bg-red-600 text-white"
                : "border border-slate-300 text-slate-600 hover:border-red-400"
            }`}
          >
            {opt.label}
          </a>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500">
                  Order ID
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500">
                  User
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500">
                  Kursus
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500">
                  Jumlah
                </th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">
                  Status
                </th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">
                  Metode
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500">
                  Tanggal
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs text-slate-500">
                      {tx.orderId.slice(0, 22)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-slate-900">
                      {tx.user.name ?? "(no name)"}
                    </p>
                    <p className="text-xs text-slate-400">{tx.user.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {tx.course.title.length > 35
                      ? tx.course.title.slice(0, 35) + "…"
                      : tx.course.title}
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-slate-900">
                    {formatRupiah(tx.amount)}
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        STATUS_BADGE[tx.status] ?? "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center text-xs text-slate-500">
                    {tx.paymentType ?? "-"}
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs text-slate-400">
                    {new Date(tx.createdAt).toLocaleDateString("id-ID")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <a
              href={buildUrl({ page: page - 1 })}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:border-red-400"
            >
              ← Sebelumnya
            </a>
          )}
          <span className="text-sm text-slate-500">
            Halaman {page} dari {totalPages}
          </span>
          {page < totalPages && (
            <a
              href={buildUrl({ page: page + 1 })}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:border-red-400"
            >
              Selanjutnya →
            </a>
          )}
        </div>
      )}
    </div>
  );
}

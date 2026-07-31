import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Transaksi Saya" };

const STATUS_BADGE = {
  PENDING: {
    label: "Menunggu",
    className: "bg-yellow-100 text-yellow-700",
  },
  SUCCESS: {
    label: "Berhasil",
    className: "bg-green-100 text-green-700",
  },
  FAILED: {
    label: "Gagal",
    className: "bg-red-100 text-red-600",
  },
  EXPIRED: {
    label: "Expired",
    className: "bg-slate-100 text-slate-500",
  },
  REFUNDED: {
    label: "Refund",
    className: "bg-purple-100 text-purple-700",
  },
};

export default async function TransactionsPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const transactions = await prisma.transaction.findMany({
    where: { userId },
    include: {
      course: {
        select: { id: true, slug: true, title: true, thumbnail: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Transaksi Saya</h1>
        <p className="mt-1 text-slate-500">
          Riwayat semua transaksi pembayaran kamu
        </p>
      </div>

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 py-16 text-slate-400">
          <span className="mb-2 text-4xl">💳</span>
          <p className="text-sm">Belum ada transaksi</p>
          <Link
            href="/courses"
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Mulai Beli Kursus
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {/* Desktop table */}
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500">
                    Order ID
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
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500">
                    Tanggal
                  </th>
                  <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => {
                  const badge = STATUS_BADGE[tx.status as keyof typeof STATUS_BADGE] ?? STATUS_BADGE.PENDING;
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <span className="font-mono text-xs text-slate-600">
                          {tx.orderId}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/courses/${tx.course.slug}`}
                          className="font-medium text-slate-900 hover:text-blue-600"
                        >
                          {tx.course.title.length > 35
                            ? tx.course.title.slice(0, 35) + "…"
                            : tx.course.title}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-slate-900">
                        {formatRupiah(tx.amount)}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs text-slate-400">
                        {new Date(tx.createdAt).toLocaleDateString("id-ID")}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        {tx.status === "PENDING" && tx.midtransToken && (
                          <Link
                            href={`/checkout/success?order_id=${tx.orderId}`}
                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                          >
                            Cek Status
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="divide-y divide-slate-100 sm:hidden">
            {transactions.map((tx) => {
              const badge = STATUS_BADGE[tx.status] ?? STATUS_BADGE.PENDING;
              return (
                <div key={tx.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-slate-900">
                        {tx.course.title.length > 30
                          ? tx.course.title.slice(0, 30) + "…"
                          : tx.course.title}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-slate-400">
                        {tx.orderId}
                      </p>
                    </div>
                    <span
                      className={`ml-2 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-semibold text-slate-900">
                      {formatRupiah(tx.amount)}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">
                        {new Date(tx.createdAt).toLocaleDateString("id-ID")}
                      </span>
                      {tx.status === "PENDING" && tx.midtransToken && (
                        <Link
                          href={`/checkout/success?order_id=${tx.orderId}`}
                          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                        >
                          Cek Status
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

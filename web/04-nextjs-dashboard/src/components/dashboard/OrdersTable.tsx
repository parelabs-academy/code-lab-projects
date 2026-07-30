import type { Order } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { formatRupiah } from "@/lib/data";
import Link from "next/link";

const STATUS_LABELS: Record<Order["status"], string> = {
  pending: "Menunggu",
  processing: "Diproses",
  shipped: "Dikirim",
  delivered: "Selesai",
  cancelled: "Dibatalkan",
};

interface OrdersTableProps {
  orders: Order[];
  showPagination?: boolean;
}

export function OrdersTable({ orders, showPagination = true }: OrdersTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <h2 className="font-semibold text-gray-900">Pesanan Terbaru</h2>
        {!showPagination && (
          <Link
            href="/dashboard/orders"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            Lihat semua →
          </Link>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Pelanggan
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                Jumlah
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                <td className="whitespace-nowrap px-6 py-3.5">
                  <span className="font-mono text-sm font-semibold text-blue-600">
                    {order.id}
                  </span>
                </td>
                <td className="px-6 py-3.5">
                  <p className="text-sm font-medium text-gray-900">
                    {order.customer}
                  </p>
                  <p className="text-xs text-gray-400">{order.date}</p>
                </td>
                <td className="whitespace-nowrap px-6 py-3.5 text-right text-sm font-semibold text-gray-900">
                  {formatRupiah(order.amount)}
                </td>
                <td className="whitespace-nowrap px-6 py-3.5">
                  <Badge status={order.status}>
                    {STATUS_LABELS[order.status]}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

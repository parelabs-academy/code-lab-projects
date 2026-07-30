import type { OrderStatus } from "@/types";

interface BadgeProps {
  status: OrderStatus;
  children: React.ReactNode;
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending:
    "bg-yellow-50 text-yellow-700 ring-1 ring-inset ring-yellow-200",
  processing:
    "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200",
  shipped:
    "bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-200",
  delivered:
    "bg-green-50 text-green-700 ring-1 ring-inset ring-green-200",
  cancelled:
    "bg-red-50 text-red-600 ring-1 ring-inset ring-red-200",
};

const DOT_STYLES: Record<OrderStatus, string> = {
  pending: "bg-yellow-500",
  processing: "bg-blue-500",
  shipped: "bg-purple-500",
  delivered: "bg-green-500",
  cancelled: "bg-red-500",
};

export function Badge({ status, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[status]}`} />
      {children}
    </span>
  );
}

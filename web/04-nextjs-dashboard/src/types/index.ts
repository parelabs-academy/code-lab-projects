// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export interface DashboardStats {
  totalRevenue: number;
  revenueGrowth: number;
  totalOrders: number;
  ordersGrowth: number;
  activeCustomers: number;
  customersGrowth: number;
  avgOrderValue: number;
  avgOrderGrowth: number;
}

// ─── Revenue Chart ────────────────────────────────────────────────────────────

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  orders: number;
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Order {
  id: string;
  customer: string;
  customerEmail: string;
  product: string;
  items: number;
  amount: number;
  status: OrderStatus;
  date: string;
}

// ─── Products ─────────────────────────────────────────────────────────────────

export type ProductTrend = "up" | "down" | "stable";

export interface Product {
  id: string;
  name: string;
  category: string;
  sold: number;
  revenue: number;
  trend: ProductTrend;
  trendPercent: number;
}

// ─── Customers ────────────────────────────────────────────────────────────────

export type CustomerStatus = "active" | "inactive";

export interface Customer {
  id: string;
  name: string;
  email: string;
  avatar: string;
  totalOrders: number;
  totalSpent: number;
  lastOrder: string;
  status: CustomerStatus;
  joinedAt: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Activity Feed ────────────────────────────────────────────────────────────

export type ActivityType =
  | "order_placed"
  | "order_shipped"
  | "new_customer"
  | "review_posted"
  | "payment_received";

export interface ActivityItem {
  id: string;
  type: ActivityType;
  message: string;
  time: string;
  icon: string;
}

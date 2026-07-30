import type {
  ActivityItem,
  Customer,
  DashboardStats,
  MonthlyRevenue,
  Order,
  PaginatedResult,
  Product,
} from "@/types";

// ─── Stats ────────────────────────────────────────────────────────────────────

export function getStats(): DashboardStats {
  return {
    totalRevenue: 847_250_000,
    revenueGrowth: 12.5,
    totalOrders: 3_847,
    ordersGrowth: 8.2,
    activeCustomers: 1_284,
    customersGrowth: 5.7,
    avgOrderValue: 220_250,
    avgOrderGrowth: -2.3,
  };
}

// ─── Revenue by Month ─────────────────────────────────────────────────────────

export function getRevenueByMonth(): MonthlyRevenue[] {
  return [
    { month: "Jan", revenue: 52_000_000, orders: 240 },
    { month: "Feb", revenue: 61_500_000, orders: 285 },
    { month: "Mar", revenue: 58_200_000, orders: 268 },
    { month: "Apr", revenue: 71_800_000, orders: 324 },
    { month: "May", revenue: 68_400_000, orders: 312 },
    { month: "Jun", revenue: 79_100_000, orders: 356 },
    { month: "Jul", revenue: 84_600_000, orders: 381 },
    { month: "Aug", revenue: 76_300_000, orders: 347 },
    { month: "Sep", revenue: 91_200_000, orders: 412 },
    { month: "Oct", revenue: 88_500_000, orders: 398 },
    { month: "Nov", revenue: 102_400_000, orders: 461 },
    { month: "Dec", revenue: 113_250_000, orders: 523 },
  ];
}

// ─── Orders ───────────────────────────────────────────────────────────────────

const ALL_ORDERS: Order[] = [
  {
    id: "ORD-7841",
    customer: "Budi Santoso",
    customerEmail: "budi.santoso@email.com",
    product: "Laptop Asus VivoBook 15",
    items: 1,
    amount: 8_499_000,
    status: "delivered",
    date: "2024-12-28",
  },
  {
    id: "ORD-7840",
    customer: "Siti Rahayu",
    customerEmail: "siti.rahayu@email.com",
    product: "Smartphone Samsung Galaxy A55",
    items: 2,
    amount: 9_198_000,
    status: "shipped",
    date: "2024-12-27",
  },
  {
    id: "ORD-7839",
    customer: "Ahmad Fauzi",
    customerEmail: "ahmad.fauzi@email.com",
    product: "Sepatu Nike Air Max",
    items: 1,
    amount: 1_350_000,
    status: "processing",
    date: "2024-12-27",
  },
  {
    id: "ORD-7838",
    customer: "Dewi Lestari",
    customerEmail: "dewi.lestari@email.com",
    product: "Tas Kulit Premium",
    items: 1,
    amount: 2_750_000,
    status: "delivered",
    date: "2024-12-26",
  },
  {
    id: "ORD-7837",
    customer: "Rizky Pratama",
    customerEmail: "rizky.pratama@email.com",
    product: "Headphone Sony WH-1000XM5",
    items: 1,
    amount: 4_999_000,
    status: "pending",
    date: "2024-12-26",
  },
  {
    id: "ORD-7836",
    customer: "Andi Wijaya",
    customerEmail: "andi.wijaya@email.com",
    product: "Kamera Mirrorless Sony A6400",
    items: 1,
    amount: 12_500_000,
    status: "delivered",
    date: "2024-12-25",
  },
  {
    id: "ORD-7835",
    customer: "Nurul Hidayah",
    customerEmail: "nurul.hidayah@email.com",
    product: "Buku Paket Pemrograman",
    items: 3,
    amount: 450_000,
    status: "cancelled",
    date: "2024-12-25",
  },
  {
    id: "ORD-7834",
    customer: "Fajar Nugroho",
    customerEmail: "fajar.nugroho@email.com",
    product: "Smart TV LG 55\"",
    items: 1,
    amount: 7_899_000,
    status: "shipped",
    date: "2024-12-24",
  },
  {
    id: "ORD-7833",
    customer: "Indah Permatasari",
    customerEmail: "indah.permata@email.com",
    product: "Sepeda Listrik Xiaomi",
    items: 1,
    amount: 6_750_000,
    status: "processing",
    date: "2024-12-24",
  },
  {
    id: "ORD-7832",
    customer: "Hendra Kusuma",
    customerEmail: "hendra.kusuma@email.com",
    product: "Monitor Gaming ASUS 27\"",
    items: 2,
    amount: 11_200_000,
    status: "delivered",
    date: "2024-12-23",
  },
  {
    id: "ORD-7831",
    customer: "Lina Marlina",
    customerEmail: "lina.marlina@email.com",
    product: "Parfum Chanel No. 5",
    items: 1,
    amount: 3_200_000,
    status: "delivered",
    date: "2024-12-22",
  },
  {
    id: "ORD-7830",
    customer: "Doni Hermawan",
    customerEmail: "doni.hermawan@email.com",
    product: "iPad Pro 12.9 M4",
    items: 1,
    amount: 18_999_000,
    status: "shipped",
    date: "2024-12-22",
  },
  {
    id: "ORD-7829",
    customer: "Yuni Kartika",
    customerEmail: "yuni.kartika@email.com",
    product: "Blender Vitamix Professional",
    items: 1,
    amount: 4_500_000,
    status: "pending",
    date: "2024-12-21",
  },
  {
    id: "ORD-7828",
    customer: "Reza Mahendra",
    customerEmail: "reza.mahendra@email.com",
    product: "Keyboard Mechanical Keychron K2",
    items: 1,
    amount: 1_899_000,
    status: "delivered",
    date: "2024-12-21",
  },
  {
    id: "ORD-7827",
    customer: "Putri Anggraini",
    customerEmail: "putri.anggraini@email.com",
    product: "Dress Batik Premium",
    items: 2,
    amount: 980_000,
    status: "cancelled",
    date: "2024-12-20",
  },
  {
    id: "ORD-7826",
    customer: "Arif Rahman",
    customerEmail: "arif.rahman@email.com",
    product: "Earbuds Apple AirPods Pro",
    items: 1,
    amount: 3_999_000,
    status: "processing",
    date: "2024-12-20",
  },
  {
    id: "ORD-7825",
    customer: "Maya Sari",
    customerEmail: "maya.sari@email.com",
    product: "Robot Vacuum Roborock S8",
    items: 1,
    amount: 7_200_000,
    status: "delivered",
    date: "2024-12-19",
  },
  {
    id: "ORD-7824",
    customer: "Bagas Prasetyo",
    customerEmail: "bagas.prasetyo@email.com",
    product: "Gaming Chair DXRacer",
    items: 1,
    amount: 5_500_000,
    status: "shipped",
    date: "2024-12-19",
  },
  {
    id: "ORD-7823",
    customer: "Tika Wulandari",
    customerEmail: "tika.wulandari@email.com",
    product: "Skincare Set Sulwhasoo",
    items: 1,
    amount: 2_100_000,
    status: "delivered",
    date: "2024-12-18",
  },
  {
    id: "ORD-7822",
    customer: "Galih Saputro",
    customerEmail: "galih.saputro@email.com",
    product: "Drone DJI Mini 4 Pro",
    items: 1,
    amount: 9_999_000,
    status: "pending",
    date: "2024-12-18",
  },
];

export function getRecentOrders(limit = 10): Order[] {
  return ALL_ORDERS.slice(0, limit);
}

export function getAllOrders(): Order[] {
  return ALL_ORDERS;
}

// ─── Top Products ─────────────────────────────────────────────────────────────

export function getTopProducts(): Product[] {
  return [
    {
      id: "PRD-001",
      name: "Laptop Asus VivoBook 15",
      category: "Elektronik",
      sold: 342,
      revenue: 2_906_658_000,
      trend: "up",
      trendPercent: 18.4,
    },
    {
      id: "PRD-002",
      name: "Smartphone Samsung Galaxy A55",
      category: "Elektronik",
      sold: 518,
      revenue: 2_382_732_000,
      trend: "up",
      trendPercent: 12.1,
    },
    {
      id: "PRD-003",
      name: "Kamera Mirrorless Sony A6400",
      category: "Fotografi",
      sold: 127,
      revenue: 1_587_500_000,
      trend: "stable",
      trendPercent: 0.8,
    },
    {
      id: "PRD-004",
      name: "iPad Pro 12.9 M4",
      category: "Elektronik",
      sold: 89,
      revenue: 1_690_911_000,
      trend: "up",
      trendPercent: 7.3,
    },
    {
      id: "PRD-005",
      name: "Headphone Sony WH-1000XM5",
      category: "Audio",
      sold: 203,
      revenue: 1_014_797_000,
      trend: "down",
      trendPercent: 3.2,
    },
  ];
}

// ─── Customers ────────────────────────────────────────────────────────────────

const ALL_CUSTOMERS: Customer[] = [
  {
    id: "USR-001",
    name: "Budi Santoso",
    email: "budi.santoso@email.com",
    avatar: "BS",
    totalOrders: 24,
    totalSpent: 48_750_000,
    lastOrder: "2024-12-28",
    status: "active",
    joinedAt: "2022-03-15",
  },
  {
    id: "USR-002",
    name: "Siti Rahayu",
    email: "siti.rahayu@email.com",
    avatar: "SR",
    totalOrders: 18,
    totalSpent: 32_100_000,
    lastOrder: "2024-12-27",
    status: "active",
    joinedAt: "2022-07-22",
  },
  {
    id: "USR-003",
    name: "Ahmad Fauzi",
    email: "ahmad.fauzi@email.com",
    avatar: "AF",
    totalOrders: 31,
    totalSpent: 61_450_000,
    lastOrder: "2024-12-27",
    status: "active",
    joinedAt: "2021-11-08",
  },
  {
    id: "USR-004",
    name: "Dewi Lestari",
    email: "dewi.lestari@email.com",
    avatar: "DL",
    totalOrders: 9,
    totalSpent: 15_200_000,
    lastOrder: "2024-12-26",
    status: "active",
    joinedAt: "2023-05-14",
  },
  {
    id: "USR-005",
    name: "Rizky Pratama",
    email: "rizky.pratama@email.com",
    avatar: "RP",
    totalOrders: 5,
    totalSpent: 8_900_000,
    lastOrder: "2024-12-26",
    status: "active",
    joinedAt: "2023-09-30",
  },
  {
    id: "USR-006",
    name: "Andi Wijaya",
    email: "andi.wijaya@email.com",
    avatar: "AW",
    totalOrders: 42,
    totalSpent: 94_200_000,
    lastOrder: "2024-12-25",
    status: "active",
    joinedAt: "2021-06-01",
  },
  {
    id: "USR-007",
    name: "Nurul Hidayah",
    email: "nurul.hidayah@email.com",
    avatar: "NH",
    totalOrders: 3,
    totalSpent: 2_100_000,
    lastOrder: "2024-11-10",
    status: "inactive",
    joinedAt: "2024-08-19",
  },
  {
    id: "USR-008",
    name: "Fajar Nugroho",
    email: "fajar.nugroho@email.com",
    avatar: "FN",
    totalOrders: 15,
    totalSpent: 28_700_000,
    lastOrder: "2024-12-24",
    status: "active",
    joinedAt: "2022-12-05",
  },
  {
    id: "USR-009",
    name: "Indah Permatasari",
    email: "indah.permata@email.com",
    avatar: "IP",
    totalOrders: 7,
    totalSpent: 19_400_000,
    lastOrder: "2024-12-24",
    status: "active",
    joinedAt: "2023-03-28",
  },
  {
    id: "USR-010",
    name: "Hendra Kusuma",
    email: "hendra.kusuma@email.com",
    avatar: "HK",
    totalOrders: 28,
    totalSpent: 74_600_000,
    lastOrder: "2024-12-23",
    status: "active",
    joinedAt: "2021-09-17",
  },
  {
    id: "USR-011",
    name: "Lina Marlina",
    email: "lina.marlina@email.com",
    avatar: "LM",
    totalOrders: 12,
    totalSpent: 22_800_000,
    lastOrder: "2024-12-22",
    status: "active",
    joinedAt: "2023-01-11",
  },
  {
    id: "USR-012",
    name: "Doni Hermawan",
    email: "doni.hermawan@email.com",
    avatar: "DH",
    totalOrders: 6,
    totalSpent: 45_200_000,
    lastOrder: "2024-12-22",
    status: "active",
    joinedAt: "2023-07-04",
  },
  {
    id: "USR-013",
    name: "Yuni Kartika",
    email: "yuni.kartika@email.com",
    avatar: "YK",
    totalOrders: 2,
    totalSpent: 4_500_000,
    lastOrder: "2024-12-21",
    status: "active",
    joinedAt: "2024-10-22",
  },
  {
    id: "USR-014",
    name: "Reza Mahendra",
    email: "reza.mahendra@email.com",
    avatar: "RM",
    totalOrders: 19,
    totalSpent: 37_150_000,
    lastOrder: "2024-12-21",
    status: "active",
    joinedAt: "2022-04-09",
  },
  {
    id: "USR-015",
    name: "Putri Anggraini",
    email: "putri.anggraini@email.com",
    avatar: "PA",
    totalOrders: 1,
    totalSpent: 980_000,
    lastOrder: "2024-10-05",
    status: "inactive",
    joinedAt: "2024-09-15",
  },
];

export function getCustomers(
  page = 1,
  limit = 10
): PaginatedResult<Customer> {
  const total = ALL_CUSTOMERS.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const data = ALL_CUSTOMERS.slice(offset, offset + limit);

  return { data, total, page, limit, totalPages };
}

// ─── Activity Feed ────────────────────────────────────────────────────────────

export function getActivityFeed(): ActivityItem[] {
  return [
    {
      id: "ACT-001",
      type: "order_placed",
      message: "Pesanan baru #ORD-7841 dari Budi Santoso",
      time: "2 menit yang lalu",
      icon: "🛒",
    },
    {
      id: "ACT-002",
      type: "payment_received",
      message: "Pembayaran Rp 9.198.000 diterima untuk #ORD-7840",
      time: "15 menit yang lalu",
      icon: "💳",
    },
    {
      id: "ACT-003",
      type: "order_shipped",
      message: "Pesanan #ORD-7834 telah dikirim via JNE",
      time: "1 jam yang lalu",
      icon: "📦",
    },
    {
      id: "ACT-004",
      type: "new_customer",
      message: "Pelanggan baru terdaftar: Yuni Kartika",
      time: "2 jam yang lalu",
      icon: "👤",
    },
    {
      id: "ACT-005",
      type: "review_posted",
      message: "Ulasan bintang 5 untuk Laptop Asus VivoBook 15",
      time: "3 jam yang lalu",
      icon: "⭐",
    },
    {
      id: "ACT-006",
      type: "order_placed",
      message: "Pesanan baru #ORD-7839 dari Ahmad Fauzi",
      time: "4 jam yang lalu",
      icon: "🛒",
    },
  ];
}

// ─── Utility ──────────────────────────────────────────────────────────────────

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("id-ID").format(num);
}

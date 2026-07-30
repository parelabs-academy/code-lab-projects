import type { Metadata } from "next";
import { StatCard } from "@/components/dashboard/StatCard";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { OrdersTable } from "@/components/dashboard/OrdersTable";
import { TopProducts } from "@/components/dashboard/TopProducts";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import {
  getStats,
  getRevenueByMonth,
  getRecentOrders,
  getTopProducts,
  getActivityFeed,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  const stats = getStats();
  const revenueData = getRevenueByMonth();
  const recentOrders = getRecentOrders(8);
  const topProducts = getTopProducts();
  const activity = getActivityFeed();

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Selamat datang kembali! Berikut ringkasan bisnis Anda hari ini.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Pendapatan"
          value={`Rp ${(stats.totalRevenue / 1_000_000).toFixed(1)}jt`}
          growth={stats.revenueGrowth}
          icon="💰"
          color="blue"
          description="vs bulan lalu"
        />
        <StatCard
          label="Total Pesanan"
          value={stats.totalOrders.toLocaleString("id-ID")}
          growth={stats.ordersGrowth}
          icon="🛒"
          color="green"
          description="vs bulan lalu"
        />
        <StatCard
          label="Pelanggan Aktif"
          value={stats.activeCustomers.toLocaleString("id-ID")}
          growth={stats.customersGrowth}
          icon="👥"
          color="purple"
          description="vs bulan lalu"
        />
        <StatCard
          label="Rata-rata Pesanan"
          value={`Rp ${(stats.avgOrderValue / 1_000).toFixed(0)}rb`}
          growth={stats.avgOrderGrowth}
          icon="📊"
          color="orange"
          description="vs bulan lalu"
        />
      </div>

      {/* Revenue chart */}
      <RevenueChart data={revenueData} />

      {/* Bottom row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Recent orders — 60% width */}
        <div className="lg:col-span-3">
          <OrdersTable orders={recentOrders} showPagination={false} />
        </div>

        {/* Right column — 40% width */}
        <div className="space-y-6 lg:col-span-2">
          <TopProducts products={topProducts} />
          <ActivityFeed items={activity} />
        </div>
      </div>
    </div>
  );
}

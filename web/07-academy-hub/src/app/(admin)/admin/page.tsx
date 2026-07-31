import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Admin Dashboard" };

async function getAdminStats() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    newUsersThisMonth,
    revenueResult,
    revenueThisMonthResult,
    totalEnrollments,
    activeCourses,
    recentTransactions,
    last10Days,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.transaction.aggregate({
      where: { status: "SUCCESS" },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { status: "SUCCESS", paidAt: { gte: startOfMonth } },
      _sum: { amount: true },
    }),
    prisma.enrollment.count(),
    prisma.course.count({ where: { status: "PUBLISHED" } }),
    prisma.transaction.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        course: { select: { title: true } },
      },
    }),
    // New registrations for last 7 days
    prisma.user.groupBy({
      by: ["createdAt"],
      where: { createdAt: { gte: last7Days } },
      _count: { id: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return {
    totalUsers,
    newUsersThisMonth,
    totalRevenue: revenueResult._sum.amount ?? 0,
    revenueThisMonth: revenueThisMonthResult._sum.amount ?? 0,
    totalEnrollments,
    activeCourses,
    recentTransactions,
    last10Days,
  };
}

const STATUS_BADGE = {
  PENDING: { label: "Menunggu", cls: "bg-yellow-100 text-yellow-700" },
  SUCCESS: { label: "Berhasil", cls: "bg-green-100 text-green-700" },
  FAILED: { label: "Gagal", cls: "bg-red-100 text-red-600" },
  EXPIRED: { label: "Expired", cls: "bg-slate-100 text-slate-500" },
  REFUNDED: { label: "Refund", cls: "bg-purple-100 text-purple-700" },
};

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();

  // Build a simple 10-bar revenue chart from monthly data
  // We'll use daily new user registrations as bar chart data
  const maxUsers = Math.max(...stats.last10Days.map((d) => d._count.id), 1);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="mt-1 text-slate-500">
          Pantau performa platform AcademyHub
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Users",
            value: stats.totalUsers.toLocaleString("id-ID"),
            sub: `+${stats.newUsersThisMonth} bulan ini`,
            icon: "👥",
            color: "text-blue-600",
          },
          {
            label: "Total Revenue",
            value: formatRupiah(stats.totalRevenue),
            sub: `${formatRupiah(stats.revenueThisMonth)} bulan ini`,
            icon: "💰",
            color: "text-green-600",
          },
          {
            label: "Total Enrollments",
            value: stats.totalEnrollments.toLocaleString("id-ID"),
            icon: "📚",
            color: "text-purple-600",
          },
          {
            label: "Kursus Aktif",
            value: stats.activeCourses,
            icon: "✅",
            color: "text-orange-600",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="mb-2 text-2xl">{stat.icon}</div>
            <div className={`text-xl font-extrabold ${stat.color}`}>
              {stat.value}
            </div>
            <div className="mt-0.5 text-sm text-slate-500">{stat.label}</div>
            {stat.sub && (
              <div className="mt-1 text-xs text-slate-400">{stat.sub}</div>
            )}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* User growth chart (last 7 days) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-bold text-slate-900">
            Pengguna Baru (7 Hari Terakhir)
          </h2>
          {stats.last10Days.length === 0 ? (
            <p className="text-xs text-slate-400">Belum ada data</p>
          ) : (
            <div className="flex h-32 items-end gap-2">
              {stats.last10Days.slice(-7).map((day, idx) => {
                const height = Math.round((day._count.id / maxUsers) * 100);
                const dateLabel = new Date(day.createdAt).toLocaleDateString(
                  "id-ID",
                  { weekday: "short" },
                );
                return (
                  <div
                    key={idx}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <span className="text-xs font-medium text-slate-700">
                      {day._count.id}
                    </span>
                    <div
                      className="w-full rounded-t-md bg-blue-500 transition-all"
                      style={{ height: `${Math.max(height, 4)}%` }}
                    />
                    <span className="text-xs text-slate-400">{dateLabel}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick stats */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-bold text-slate-900">
            Ringkasan Bulan Ini
          </h2>
          <div className="space-y-4">
            {[
              {
                label: "Revenue Bulan Ini",
                value: formatRupiah(stats.revenueThisMonth),
                icon: "💰",
              },
              {
                label: "User Baru Bulan Ini",
                value: stats.newUsersThisMonth,
                icon: "👤",
              },
              {
                label: "Total Kursus Aktif",
                value: stats.activeCourses,
                icon: "📚",
              },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span>{item.icon}</span>
                  <span className="text-sm text-slate-600">{item.label}</span>
                </div>
                <span className="font-semibold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent transactions */}
      <section>
        <h2 className="mb-4 text-base font-bold text-slate-900">
          Transaksi Terbaru
        </h2>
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
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500">
                    Tanggal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentTransactions.map((tx) => {
                  const badge =
                    STATUS_BADGE[tx.status as keyof typeof STATUS_BADGE] ?? STATUS_BADGE.PENDING;
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <span className="font-mono text-xs text-slate-500">
                          {tx.orderId.slice(0, 20)}...
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">
                        {tx.user.name ?? tx.user.email}
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">
                        {tx.course.title.length > 30
                          ? tx.course.title.slice(0, 30) + "…"
                          : tx.course.title}
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-slate-900">
                        {formatRupiah(tx.amount)}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs text-slate-400">
                        {new Date(tx.createdAt).toLocaleDateString("id-ID")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest) {
  try {
    const session = await auth();
    const userRole = (session?.user as { role?: string })?.role;

    if (!session?.user?.id || userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalUsers,
      newUsersThisMonth,
      revenueResult,
      revenueThisMonthResult,
      totalEnrollments,
      activeCourses,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({
        where: { createdAt: { gte: startOfMonth } },
      }),
      prisma.transaction.aggregate({
        where: { status: "SUCCESS" },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: {
          status: "SUCCESS",
          paidAt: { gte: startOfMonth },
        },
        _sum: { amount: true },
      }),
      prisma.enrollment.count(),
      prisma.course.count({ where: { status: "PUBLISHED" } }),
    ]);

    return NextResponse.json({
      totalUsers,
      newUsersThisMonth,
      totalRevenue: revenueResult._sum.amount ?? 0,
      revenueThisMonth: revenueThisMonthResult._sum.amount ?? 0,
      totalEnrollments,
      activeCourses,
    });
  } catch (error) {
    console.error("[GET /api/admin/stats]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

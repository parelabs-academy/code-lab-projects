import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const [earnedResult, redeemedResult, ledger] = await Promise.all([
      prisma.pointLedger.aggregate({
        where: { userId, type: "EARNED" },
        _sum: { points: true },
      }),
      prisma.pointLedger.aggregate({
        where: { userId, type: "REDEEMED" },
        _sum: { points: true },
      }),
      prisma.pointLedger.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
    ]);

    const totalEarned = earnedResult._sum.points ?? 0;
    const totalRedeemed = redeemedResult._sum.points ?? 0;

    return NextResponse.json({
      balance: totalEarned - totalRedeemed,
      totalEarned,
      totalRedeemed,
      ledger,
    });
  } catch (error) {
    console.error("[GET /api/points]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

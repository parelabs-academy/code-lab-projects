import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orderId } = await params;

    const transaction = await prisma.transaction.findUnique({
      where: { orderId },
      include: {
        course: {
          select: {
            id: true,
            slug: true,
            title: true,
            thumbnail: true,
          },
        },
      },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: "Transaksi tidak ditemukan" },
        { status: 404 },
      );
    }

    // Only allow owner to view transaction
    if (transaction.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({
      orderId: transaction.orderId,
      status: transaction.status,
      amount: transaction.amount,
      course: transaction.course,
      paidAt: transaction.paidAt,
      createdAt: transaction.createdAt,
    });
  } catch (error) {
    console.error("[GET /api/payment/status/[orderId]]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

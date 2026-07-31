import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { snap, generateOrderId } from "@/lib/midtrans";

const POINTS_DISCOUNT_MAP: Record<number, number> = {
  0: 0,
  100: 5,
  200: 10,
  300: 15,
};

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      courseId: string;
      pointsToRedeem: number;
    };

    const { courseId, pointsToRedeem = 0 } = body;

    if (!courseId) {
      return NextResponse.json({ error: "courseId diperlukan" }, { status: 400 });
    }

    const userId = session.user.id;

    // Check course exists
    const course = await prisma.course.findUnique({
      where: { id: courseId, status: "PUBLISHED" },
    });

    if (!course) {
      return NextResponse.json({ error: "Kursus tidak ditemukan" }, { status: 404 });
    }

    // Check not already enrolled
    const alreadyEnrolled = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (alreadyEnrolled) {
      return NextResponse.json(
        { error: "Kamu sudah terdaftar di kursus ini" },
        { status: 409 },
      );
    }

    // Validate points redemption
    const validPointsAmounts = [0, 100, 200, 300];
    if (!validPointsAmounts.includes(pointsToRedeem)) {
      return NextResponse.json(
        { error: "Jumlah poin yang diredeem tidak valid" },
        { status: 400 },
      );
    }

    // Check user has enough points
    if (pointsToRedeem > 0) {
      const [earned, redeemed] = await Promise.all([
        prisma.pointLedger
          .aggregate({
            where: { userId, type: "EARNED" },
            _sum: { points: true },
          })
          .then((r) => r._sum.points ?? 0),
        prisma.pointLedger
          .aggregate({
            where: { userId, type: "REDEEMED" },
            _sum: { points: true },
          })
          .then((r) => r._sum.points ?? 0),
      ]);

      const balance = earned - redeemed;
      if (balance < pointsToRedeem) {
        return NextResponse.json(
          { error: "Poin tidak mencukupi" },
          { status: 400 },
        );
      }
    }

    // Calculate final amount
    const discountPercent = POINTS_DISCOUNT_MAP[pointsToRedeem] ?? 0;
    const discount = Math.floor((course.price * discountPercent) / 100);
    const finalAmount = Math.max(1000, course.price - discount); // Minimum Rp 1.000

    // Fetch user info for Midtrans customer details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true },
    });

    const orderId = generateOrderId(userId);

    // Create Midtrans Snap transaction
    const midtransResponse = await snap.createTransaction({
      transaction_details: {
        order_id: orderId,
        gross_amount: finalAmount,
      },
      customer_details: {
        first_name: user?.name ?? "Student",
        email: user?.email ?? "",
      },
      item_details: [
        {
          id: courseId,
          price: finalAmount,
          quantity: 1,
          name: course.title.substring(0, 50),
        },
      ],
    });

    // Save transaction to DB
    const transaction = await prisma.transaction.create({
      data: {
        userId,
        courseId,
        orderId,
        amount: finalAmount,
        status: "PENDING",
        midtransToken: midtransResponse.token,
        midtransRedirectUrl: midtransResponse.redirect_url,
        metadata: {
          pointsToRedeem,
          discountPercent,
          discount,
          originalPrice: course.price,
        },
      },
    });

    return NextResponse.json({
      token: midtransResponse.token,
      redirectUrl: midtransResponse.redirect_url,
      orderId: transaction.orderId,
    });
  } catch (error) {
    console.error("[POST /api/payment/create]", error);
    return NextResponse.json(
      { error: "Gagal membuat transaksi pembayaran" },
      { status: 500 },
    );
  }
}

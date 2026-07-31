import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyMidtransSignature } from "@/lib/midtrans";
import { POINT_REWARDS } from "@/constants/points";
import crypto from "crypto";

interface MidtransNotification {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  fraud_status?: string;
  payment_type?: string;
}

export async function POST(req: NextRequest) {
  // Always return 200 — Midtrans retries on any non-2xx response
  try {
    const notification = (await req.json()) as MidtransNotification;

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
      payment_type,
    } = notification;

    // Verify signature
    const serverKey = process.env.MIDTRANS_SERVER_KEY!;
    const isValid = verifyMidtransSignature(
      order_id,
      status_code,
      gross_amount,
      serverKey,
      signature_key,
    );

    if (!isValid) {
      console.warn("[Midtrans Webhook] Invalid signature for order:", order_id);
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Find transaction
    const transaction = await prisma.transaction.findUnique({
      where: { orderId: order_id },
      include: { course: true },
    });

    if (!transaction) {
      console.warn("[Midtrans Webhook] Transaction not found:", order_id);
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Map Midtrans status to our status
    let newStatus: "PENDING" | "SUCCESS" | "FAILED" | "EXPIRED" | "REFUNDED" =
      "PENDING";

    if (
      transaction_status === "capture" ||
      transaction_status === "settlement"
    ) {
      if (fraud_status === "challenge") {
        newStatus = "PENDING";
      } else {
        newStatus = "SUCCESS";
      }
    } else if (
      transaction_status === "cancel" ||
      transaction_status === "deny" ||
      transaction_status === "failure"
    ) {
      newStatus = "FAILED";
    } else if (transaction_status === "expire") {
      newStatus = "EXPIRED";
    } else if (transaction_status === "refund") {
      newStatus = "REFUNDED";
    }

    // Skip if already processed
    if (transaction.status === newStatus) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    await prisma.$transaction(async (tx) => {
      // Update transaction status
      await tx.transaction.update({
        where: { orderId: order_id },
        data: {
          status: newStatus,
          paymentType: payment_type,
          paidAt: newStatus === "SUCCESS" ? new Date() : null,
        },
      });

      if (newStatus === "SUCCESS") {
        const { userId, courseId } = transaction;
        const metadata = transaction.metadata as {
          pointsToRedeem?: number;
        } | null;

        // Create enrollment (idempotent)
        await tx.enrollment.upsert({
          where: { userId_courseId: { userId, courseId } },
          update: {},
          create: { userId, courseId, status: "ACTIVE" },
        });

        // Check if this is user's first enrollment
        const enrollmentCount = await tx.enrollment.count({ where: { userId } });
        if (enrollmentCount === 1) {
          // First enrollment bonus
          await tx.pointLedger.create({
            data: {
              userId,
              points: POINT_REWARDS.FIRST_ENROLLMENT,
              type: "EARNED",
              reason: "Pendaftaran kursus pertama",
              referenceId: courseId,
            },
          });
        }

        // Redeem points if used in checkout
        const pointsToRedeem = metadata?.pointsToRedeem ?? 0;
        if (pointsToRedeem > 0) {
          await tx.pointLedger.create({
            data: {
              userId,
              points: pointsToRedeem,
              type: "REDEEMED",
              reason: `Redeem poin untuk kursus ${transaction.course.title}`,
              referenceId: order_id,
            },
          });
        }
      }
    });

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error("[Midtrans Webhook] Error:", error);
    // Still return 200 to prevent Midtrans from endless retries on our server errors
    return NextResponse.json({ received: true }, { status: 200 });
  }
}

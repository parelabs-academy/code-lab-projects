"use server";

/**
 * Points Server Actions
 *
 * Manages the AcademyHub gamification point system:
 *  - Querying a user's point balance and ledger history
 *  - Awarding points for completed activities
 *  - Redeeming points for discounts during checkout
 *
 * All writes go through the `point_ledger` table.
 * The current balance is always derived (totalEarned − totalRedeemed)
 * rather than stored as a column, keeping the ledger as the source of truth.
 */

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { POINT_REWARDS } from "@/constants/points";
import type { ApiResponse, PointSummary } from "@/types";
import type { PointRewardKey } from "@/constants/points";

// ---------------------------------------------------------------------------
// getUserPoints
// ---------------------------------------------------------------------------

/**
 * Retrieves the authenticated user's complete point summary including
 * their balance, total earned, total redeemed, and the 50 most recent
 * ledger entries.
 *
 * @param userId - Optional override; defaults to the session user's ID.
 *                 Useful for admin pages viewing another user's points.
 */
export async function getUserPoints(userId?: string): Promise<PointSummary> {
  const session = await auth();
  const uid = userId ?? session?.user?.id;

  const empty: PointSummary = {
    totalEarned: 0,
    totalRedeemed: 0,
    balance: 0,
    ledger: [],
  };

  if (!uid) return empty;

  const ledger = await prisma.pointLedger.findMany({
    where: { userId: uid },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const totalEarned = ledger
    .filter((entry) => entry.type === "EARNED")
    .reduce((sum, entry) => sum + entry.points, 0);

  const totalRedeemed = ledger
    .filter((entry) => entry.type === "REDEEMED")
    .reduce((sum, entry) => sum + entry.points, 0);

  return {
    totalEarned,
    totalRedeemed,
    balance: totalEarned - totalRedeemed,
    ledger,
  };
}

// ---------------------------------------------------------------------------
// awardPoints
// ---------------------------------------------------------------------------

/**
 * Awards points to a user for completing a specific activity.
 * The point value is looked up from the POINT_REWARDS constant map.
 *
 * Idempotency: callers should pass a meaningful `referenceId` (e.g., lessonId)
 * so the UI can de-duplicate reward notifications — this action itself does not
 * enforce idempotency at the DB level.
 *
 * @param userId      - The user receiving the points
 * @param type        - The reward type key (e.g., "LESSON_COMPLETED")
 * @param referenceId - Optional entity ID this reward is tied to
 */
export async function awardPoints(
  userId: string,
  type: PointRewardKey,
  referenceId?: string
): Promise<ApiResponse<{ pointsAwarded: number; newBalance: number }>> {
  if (!userId) {
    return { success: false, error: "userId is required." };
  }

  const points = POINT_REWARDS[type];

  await prisma.pointLedger.create({
    data: {
      userId,
      points,
      type: "EARNED",
      reason: formatRewardReason(type),
      referenceId,
    },
  });

  // Calculate updated balance
  const summary = await getUserPoints(userId);

  return {
    success: true,
    data: { pointsAwarded: points, newBalance: summary.balance },
    message: `+${points} poin diperoleh!`,
  };
}

// ---------------------------------------------------------------------------
// redeemPoints
// ---------------------------------------------------------------------------

/**
 * Redeems points from a user's balance for a discount during checkout.
 * Validates that the user has sufficient balance before deducting.
 *
 * @param userId - The user redeeming the points
 * @param amount - Number of points to redeem (must be positive)
 * @param reason - Human-readable description of what was purchased
 * @param referenceId - Optional transaction/order ID for audit trail
 */
export async function redeemPoints(
  userId: string,
  amount: number,
  reason: string,
  referenceId?: string
): Promise<ApiResponse<{ remainingBalance: number }>> {
  if (!userId) {
    return { success: false, error: "userId is required." };
  }

  if (amount <= 0) {
    return { success: false, error: "Jumlah poin yang ditukarkan harus lebih dari 0." };
  }

  // Check current balance
  const summary = await getUserPoints(userId);

  if (summary.balance < amount) {
    return {
      success: false,
      error: `Poin tidak mencukupi. Saldo saat ini: ${summary.balance} poin.`,
    };
  }

  await prisma.pointLedger.create({
    data: {
      userId,
      points: amount,
      type: "REDEEMED",
      reason,
      referenceId,
    },
  });

  return {
    success: true,
    data: { remainingBalance: summary.balance - amount },
    message: `${amount} poin berhasil ditukarkan.`,
  };
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Converts a PointRewardKey to a user-readable Indonesian description.
 */
function formatRewardReason(type: PointRewardKey): string {
  const reasons: Record<PointRewardKey, string> = {
    LESSON_COMPLETED: "Pelajaran berhasil diselesaikan",
    QUIZ_PASSED: "Quiz berhasil diselesaikan",
    COURSE_COMPLETED: "Kursus berhasil diselesaikan",
    FIRST_ENROLLMENT: "Bonus pendaftaran kursus pertama",
    PROFILE_COMPLETED: "Profil berhasil dilengkapi",
  };
  return reasons[type];
}

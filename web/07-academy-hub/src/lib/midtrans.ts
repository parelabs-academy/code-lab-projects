/**
 * Midtrans Payment Gateway Client
 *
 * Provides configured Snap and CoreAPI instances for handling payments.
 * Toggle between sandbox and production via MIDTRANS_IS_PRODUCTION env var.
 *
 * Sandbox dashboard: https://dashboard.sandbox.midtrans.com
 * Production dashboard: https://dashboard.midtrans.com
 */

import MidtransClient from "midtrans-client";
import crypto from "crypto";

/**
 * Snap client — used for the hosted payment page / popup.
 * Returns a `token` and `redirect_url` which the frontend uses to open
 * the Midtrans payment UI.
 */
export const snap = new MidtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
  serverKey: process.env.MIDTRANS_SERVER_KEY!,
  clientKey: process.env.MIDTRANS_CLIENT_KEY!,
});

/**
 * CoreAPI client — used for server-side status checks and refund requests.
 * Does NOT expose a payment UI; it calls the REST API directly.
 */
export const coreApi = new MidtransClient.CoreApi({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
  serverKey: process.env.MIDTRANS_SERVER_KEY!,
});

/**
 * Generates a unique order ID for Midtrans transactions.
 *
 * Format: AH-{last6ofUserId}-{timestamp}
 * Example: AH-XYZ123-1731234567890
 *
 * @param userId - The user's database ID (cuid)
 * @returns A collision-resistant order ID string
 */
export function generateOrderId(userId: string): string {
  const userSuffix = userId.slice(-6).toUpperCase();
  return `AH-${userSuffix}-${Date.now()}`;
}

/**
 * Ensures the amount is a valid integer Rupiah value for Midtrans.
 * Midtrans rejects decimal values; always round before sending.
 *
 * @param rupiah - Amount in Indonesian Rupiah
 * @returns Integer Rupiah amount
 */
export function formatMidtransAmount(rupiah: number): number {
  return Math.round(rupiah);
}

/**
 * Verifies the SHA-512 signature in Midtrans webhook notifications.
 *
 * Midtrans signs each notification with:
 *   SHA512(order_id + status_code + gross_amount + server_key)
 *
 * Always verify before processing payment status updates to prevent spoofing.
 *
 * @param orderId - The transaction order ID
 * @param statusCode - HTTP status code from notification (e.g., "200")
 * @param grossAmount - Transaction amount as string (e.g., "3000000.00")
 * @param serverKey - Your Midtrans server key
 * @param receivedSignature - The signature_key from the webhook payload
 * @returns true if the signature is valid
 */
export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  serverKey: string,
  receivedSignature: string
): boolean {
  const raw = `${orderId}${statusCode}${grossAmount}${serverKey}`;
  const expected = crypto.createHash("sha512").update(raw).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(receivedSignature, "hex"));
}

/**
 * Maps a Midtrans transaction_status string to our internal TransactionStatus enum value.
 *
 * @param midtransStatus - The transaction_status from Midtrans webhook
 * @returns Internal status string
 */
export function mapMidtransStatus(
  midtransStatus: string
): "PENDING" | "SUCCESS" | "FAILED" | "EXPIRED" | "REFUNDED" {
  switch (midtransStatus) {
    case "capture":
    case "settlement":
      return "SUCCESS";
    case "pending":
      return "PENDING";
    case "deny":
    case "cancel":
    case "failure":
      return "FAILED";
    case "expire":
      return "EXPIRED";
    case "refund":
    case "partial_refund":
      return "REFUNDED";
    default:
      return "PENDING";
  }
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCartStore } from "@/store/cartStore";
import { formatRupiah } from "@/lib/utils";
import { REDEMPTION_TIERS } from "@/constants/points";
import { ROUTES } from "@/constants/routes";

declare global {
  interface Window {
    snap: {
      pay: (
        _token: string,
        _options: {
          onSuccess: (_result: unknown) => void;
          onPending: (_result: unknown) => void;
          onError: (_result: unknown) => void;
          onClose: () => void;
        },
      ) => void;
    };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const cart = useCartStore();

  const [loading, setLoading] = useState(false);
  const [snapReady, setSnapReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load Midtrans Snap script
  useEffect(() => {
    if (document.querySelector('[data-midtrans-snap]')) {
      setSnapReady(true);
      return;
    }
    const script = document.createElement("script");
    script.src =
      process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true"
        ? "https://app.midtrans.com/snap/snap.js"
        : "https://app.sandbox.midtrans.com/snap/snap.js";
    script.setAttribute(
      "data-client-key",
      process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? "",
    );
    script.setAttribute("data-midtrans-snap", "1");
    script.onload = () => setSnapReady(true);
    document.body.appendChild(script);
  }, []);

  // Redirect if cart is empty
  useEffect(() => {
    if (!cart.items || cart.items.length === 0) {
      router.replace(ROUTES.COURSES);
    }
  }, [cart.items, router]);

  async function handlePay() {
    const course = cart.items?.[0];
    if (!course) return;

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          pointsToRedeem: cart.appliedDiscount?.pointsRequired ?? 0,
        }),
      });

      const data = await res.json() as {
        token?: string;
        orderId?: string;
        error?: string;
      };

      if (!res.ok || !data.token) {
        setError(data.error ?? "Gagal membuat transaksi");
        return;
      }

      if (!snapReady || !window.snap) {
        // Fallback to redirect URL
        const statusUrl = `${ROUTES.STUDENT.CHECKOUT_SUCCESS}?order_id=${data.orderId}`;
        router.push(statusUrl);
        return;
      }

      window.snap.pay(data.token, {
        onSuccess: () => {
          cart.clearCart();
          router.push(
            `${ROUTES.STUDENT.CHECKOUT_SUCCESS}?order_id=${data.orderId}`,
          );
        },
        onPending: () => {
          router.push(
            `${ROUTES.STUDENT.CHECKOUT_SUCCESS}?order_id=${data.orderId}`,
          );
        },
        onError: () => {
          setError("Pembayaran gagal. Silakan coba lagi.");
        },
        onClose: () => {
          // User closed the popup without completing
        },
      });
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  const course = cart.items?.[0];
  if (!course) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="mt-1 text-slate-500">Selesaikan pembayaran untuk mulai belajar</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ── Left: cart + points ─────────────────────────────────────────── */}
        <div className="space-y-4 lg:col-span-2">
          {/* Course item */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center gap-4 p-5">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                {course.thumbnail ? (
                  <Image
                    src={course.thumbnail}
                    alt={course.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-3xl">
                    📚
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900">{course.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{course.shortDesc}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-bold text-slate-900">
                  {formatRupiah(course.price)}
                </p>
                {course.originalPrice && course.originalPrice > course.price && (
                  <p className="text-xs text-slate-400 line-through">
                    {formatRupiah(course.originalPrice)}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Points redemption */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="mb-4 font-semibold text-slate-900">
              Tukar Poin untuk Diskon
            </h3>
            <div className="space-y-3">
              {/* No discount option */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-blue-400">
                <input
                  type="radio"
                  name="points"
                  checked={!cart.appliedDiscount}
                  onChange={() => cart.removeDiscount()}
                  className="accent-blue-600"
                />
                <span className="text-sm text-slate-700">
                  Tidak tukar poin
                </span>
              </label>

              {REDEMPTION_TIERS.map((tier) => (
                <label
                  key={tier.pointsRequired}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-blue-400"
                >
                  <input
                    type="radio"
                    name="points"
                    checked={
                      cart.appliedDiscount?.pointsRequired === tier.pointsRequired
                    }
                    onChange={() =>
                      cart.applyPointDiscount({
                        pointsRequired: tier.pointsRequired,
                        discountPercent: tier.discountPercent,
                        label: tier.label,
                      })
                    }
                    className="accent-blue-600"
                  />
                  <div className="flex-1 text-sm">
                    <p className="font-medium text-slate-900">{tier.label}</p>
                    <p className="text-xs text-slate-500">{tier.description}</p>
                  </div>
                  <span className="text-sm font-semibold text-blue-600">
                    -{tier.discountPercent}%
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right: order summary ─────────────────────────────────────────── */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="mb-4 font-bold text-slate-900">Ringkasan Pesanan</h3>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <span className="text-slate-900">
                  {formatRupiah(cart.totalBasePrice)}
                </span>
              </div>
              {cart.pointDiscountSavings > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Diskon Poin</span>
                  <span>-{formatRupiah(cart.pointDiscountSavings)}</span>
                </div>
              )}
            </div>

            <div className="my-4 border-t border-slate-200" />

            <div className="flex justify-between text-base font-bold">
              <span className="text-slate-900">Total</span>
              <span className="text-blue-600">
                {formatRupiah(cart.totalPrice)}
              </span>
            </div>

            {cart.totalSavings > 0 && (
              <p className="mt-2 text-xs text-green-600">
                Kamu hemat {formatRupiah(cart.totalSavings)} 🎉
              </p>
            )}

            <button
              onClick={handlePay}
              disabled={loading || !course}
              className="mt-5 flex w-full items-center justify-center rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Memproses...
                </>
              ) : (
                "Bayar Sekarang"
              )}
            </button>

            <p className="mt-3 text-center text-xs text-slate-400">
              Pembayaran aman via Midtrans 🔒
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

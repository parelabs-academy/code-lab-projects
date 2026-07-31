"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";

interface TransactionStatus {
  orderId: string;
  status: string;
  amount: number;
  course: {
    id: string;
    slug: string;
    title: string;
    thumbnail: string | null;
  };
}

const MAX_ATTEMPTS = 10;
const POLL_INTERVAL_MS = 3000;

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get("order_id");

  const [status, setStatus] = useState<TransactionStatus | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  async function checkStatus() {
    if (!orderId) return;

    try {
      const res = await fetch(`/api/payment/status/${orderId}`);
      const data = await res.json() as TransactionStatus & { error?: string };

      if (!res.ok) return;

      setStatus(data);

      if (data.status === "SUCCESS" || data.status === "FAILED" || data.status === "EXPIRED") {
        // Terminal state — stop polling
        if (intervalRef.current) clearInterval(intervalRef.current);
        setLoading(false);
      }
    } catch {
      // Network error — keep polling
    }
  }

  useEffect(() => {
    if (!orderId) {
      router.replace(ROUTES.COURSES);
      return;
    }

    // Immediate check
    void checkStatus();

    // Poll every 3 seconds
    intervalRef.current = setInterval(() => {
      setAttempts((prev) => {
        const next = prev + 1;
        if (next >= MAX_ATTEMPTS) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setLoading(false);
        }
        return next;
      });
      void checkStatus();
    }, POLL_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  if (!orderId) return null;

  // SUCCESS
  if (status?.status === "SUCCESS") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        {/* Checkmark animation */}
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
          <svg
            className="h-12 w-12 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-slate-900">
          Pembayaran Berhasil! 🎉
        </h1>
        <p className="mt-2 text-slate-500">
          Kamu sekarang dapat mengakses kursus
        </p>

        {status.course && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 text-left">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Kursus yang dibeli
            </p>
            <h2 className="mt-1 text-base font-semibold text-slate-900">
              {status.course.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Order: <span className="font-mono">{status.orderId}</span>
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {status.course && (
            <Link
              href={ROUTES.STUDENT.MY_COURSES}
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Mulai Belajar →
            </Link>
          )}
          <Link
            href={ROUTES.STUDENT.DASHBOARD}
            className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // FAILED / EXPIRED
  if (status?.status === "FAILED" || status?.status === "EXPIRED") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-red-100">
          <svg
            className="h-12 w-12 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          {status.status === "EXPIRED" ? "Pembayaran Kadaluarsa" : "Pembayaran Gagal"}
        </h1>
        <p className="mt-2 text-slate-500">
          {status.status === "EXPIRED"
            ? "Sesi pembayaran telah berakhir. Silakan coba kembali."
            : "Terjadi kesalahan saat pembayaran. Silakan coba lagi."}
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            href={ROUTES.STUDENT.CHECKOUT}
            className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Coba Lagi
          </Link>
          <Link
            href={ROUTES.COURSES}
            className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Kembali ke Kursus
          </Link>
        </div>
      </div>
    );
  }

  // PENDING / still polling
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      {loading ? (
        <>
          <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-blue-100">
            <svg
              className="h-10 w-10 animate-spin text-blue-600"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Menunggu Konfirmasi Pembayaran
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Sedang memverifikasi pembayaran kamu...
          </p>
          <div className="mt-4 flex items-center gap-1">
            {Array.from({ length: MAX_ATTEMPTS }, (_, i) => (
              <div
                key={i}
                className={`h-1.5 w-1.5 rounded-full transition-all ${
                  i < attempts ? "bg-blue-600" : "bg-slate-200"
                }`}
              />
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="mb-6 text-5xl">⏳</div>
          <h1 className="text-xl font-bold text-slate-900">
            Pembayaran Sedang Diproses
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Pembayaran kamu sedang diverifikasi oleh sistem. Kamu akan menerima
            konfirmasi segera.
          </p>
          <div className="mt-8 flex gap-3">
            <button
              onClick={() => {
                setAttempts(0);
                setLoading(true);
                void checkStatus();
              }}
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Refresh Status
            </button>
            <Link
              href={ROUTES.STUDENT.TRANSACTIONS}
              className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Lihat Transaksi
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

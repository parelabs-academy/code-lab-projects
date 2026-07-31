"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[GlobalError]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center">
      <div className="mb-6 text-7xl select-none" aria-hidden>
        ⚠️
      </div>

      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        Terjadi Kesalahan
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500">
        Maaf, terjadi kesalahan yang tidak terduga. Tim kami telah diberitahu
        dan sedang menangani masalah ini.
      </p>

      {process.env.NODE_ENV === "development" && error.message && (
        <div className="mt-4 max-w-lg overflow-auto rounded-xl bg-red-50 px-4 py-3 text-left">
          <p className="font-mono text-xs text-red-700">{error.message}</p>
          {error.digest && (
            <p className="mt-1 font-mono text-xs text-red-400">
              Digest: {error.digest}
            </p>
          )}
        </div>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={reset}
          className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-blue-700"
        >
          Coba Lagi
        </button>
        <Link
          href="/"
          className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}

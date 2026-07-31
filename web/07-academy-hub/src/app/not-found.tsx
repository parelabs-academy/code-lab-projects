import Link from "next/link";
import { ROUTES } from "@/constants/routes";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center">
      {/* Illustration */}
      <div className="mb-8 text-8xl select-none" aria-hidden>
        🔍
      </div>

      <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
        404
      </h1>
      <h2 className="mt-2 text-lg font-semibold text-slate-700">
        Halaman tidak ditemukan
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500">
        Maaf, halaman yang kamu cari tidak ada atau telah dipindahkan.
        Pastikan URL sudah benar, atau kembali ke halaman utama.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href={ROUTES.HOME}
          className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-blue-700"
        >
          Kembali ke Beranda
        </Link>
        <Link
          href={ROUTES.COURSES}
          className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Jelajahi Kursus
        </Link>
      </div>
    </div>
  );
}

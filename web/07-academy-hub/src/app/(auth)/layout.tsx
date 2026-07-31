import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Autentikasi",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      {/* ── Brand Panel (left, desktop only) ─────────────────────────────── */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-10 text-white lg:flex lg:w-1/2 xl:w-2/5">
        {/* Background decoration */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 right-0 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-16 -left-8 h-64 w-64 rounded-full bg-indigo-500/30 blur-3xl" />
          <div className="absolute right-12 top-1/3 h-40 w-40 rounded-full bg-blue-400/20 blur-2xl" />
        </div>

        {/* Logo */}
        <Link href="/" className="relative z-10 text-2xl font-bold">
          Academy<span className="text-blue-200">Hub</span>
        </Link>

        {/* Center content */}
        <div className="relative z-10">
          <h1 className="text-3xl font-extrabold leading-tight xl:text-4xl">
            Kuasai Skill Digital,
            <br />
            <span className="text-yellow-300">AI &amp; Programming</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-blue-100">
            Bergabunglah dengan 500+ pelajar yang sudah mengakselerasi karier
            mereka bersama mentor berpengalaman.
          </p>

          {/* Feature list */}
          <ul className="mt-8 space-y-3">
            {[
              "Mentor berpengalaman dari top companies",
              "Sertifikat resmi diakui industri",
              "Belajar kapanpun & dimanapun",
              "AI Tutor siap membantu 24/7",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Footer stats */}
        <div className="relative z-10 grid grid-cols-3 gap-4 border-t border-white/20 pt-8 text-center">
          {[
            { label: "Students", value: "500+" },
            { label: "Rating", value: "4.9★" },
            { label: "Job-ready", value: "90%" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-xl font-bold">{stat.value}</div>
              <div className="text-xs text-blue-200">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Form Panel (right) ────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-12 lg:px-16">
        {/* Mobile logo */}
        <Link href="/" className="mb-8 text-xl font-bold text-blue-600 lg:hidden">
          Academy<span className="text-slate-900">Hub</span>
        </Link>

        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

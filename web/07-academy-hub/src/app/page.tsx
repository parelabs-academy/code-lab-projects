import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";

export const dynamic = "force-dynamic";

// Re-map for convenience
const NAV = {
  COURSES: ROUTES.COURSES,
  LOGIN: ROUTES.LOGIN,
  REGISTER: ROUTES.REGISTER,
  COURSE_DETAIL: ROUTES.COURSE,
};

async function getFeaturedCourses() {
  return prisma.course.findMany({
    where: { status: "PUBLISHED", isFeatured: true },
    take: 4,
    include: {
      mentor: { select: { name: true, image: true } },
      _count: { select: { enrollments: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

const STATS = [
  { label: "Students", value: "500+" },
  { label: "Program Bootcamp", value: "6" },
  { label: "Rating", value: "4.9" },
  { label: "Job-ready", value: "90%" },
];

const STEPS = [
  {
    step: "01",
    title: "Pilih Kursus",
    desc: "Temukan kursus yang sesuai dengan tujuanmu dari katalog kami.",
  },
  {
    step: "02",
    title: "Bayar & Mulai",
    desc: "Bayar dengan mudah via berbagai metode pembayaran, lalu langsung belajar.",
  },
  {
    step: "03",
    title: "Raih Sertifikat",
    desc: "Selesaikan semua materi dan dapatkan sertifikat resmi yang diakui industri.",
  },
];

const TESTIMONIALS = [
  {
    name: "Andi Pratama",
    role: "Frontend Developer @ Tokopedia",
    avatar: "AP",
    text: "AcademyHub benar-benar mengubah karier saya. Materi sangat terstruktur dan mentor responsif.",
  },
  {
    name: "Siti Rahayu",
    role: "Data Analyst @ Gojek",
    avatar: "SR",
    text: "Kursus AI di sini sangat praktikal. Dalam 3 bulan saya sudah bisa apply ilmunya di pekerjaan.",
  },
  {
    name: "Budi Santoso",
    role: "Fullstack Dev @ Startup",
    avatar: "BS",
    text: "Sertifikat AcademyHub diakui oleh perusahaan tempat saya kerja. Worth every rupiah!",
  },
];

const LEVEL_LABEL: Record<string, string> = {
  BEGINNER: "Pemula",
  INTERMEDIATE: "Menengah",
  ADVANCED: "Mahir",
};

export default async function HomePage() {
  const featured = await getFeaturedCourses();

  return (
    <div className="min-h-screen bg-white">
      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="container-app flex h-16 items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">
            Academy<span className="text-slate-900">Hub</span>
          </Link>
          <div className="hidden items-center gap-6 md:flex">
            <Link
              href={NAV.COURSES}
              className="text-sm font-medium text-slate-600 hover:text-blue-600"
            >
              Kursus
            </Link>
            <Link
              href={NAV.LOGIN}
              className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
            >
              Masuk
            </Link>
            <Link
              href={NAV.REGISTER}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Daftar Gratis
            </Link>
          </div>
          <Link
            href={NAV.LOGIN}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white md:hidden"
          >
            Masuk
          </Link>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 py-20 text-white">
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 right-0 h-96 w-96 rounded-full bg-blue-500/30 blur-3xl" />
          <div className="absolute -bottom-20 left-0 h-72 w-72 rounded-full bg-indigo-600/40 blur-3xl" />
        </div>

        <div className="container-app relative text-center">
          <span className="mb-4 inline-block rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur-sm">
            Platform Belajar #1 di Indonesia
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Kuasai Skill Digital,{" "}
            <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
              AI &amp; Programming
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-blue-100">
            Belajar dari mentor berpengalaman industri, raih sertifikat resmi,
            dan akselerasi karier digitalmu bersama ribuan pelajar lainnya.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href={NAV.COURSES}
              className="rounded-xl bg-white px-8 py-3.5 text-base font-semibold text-blue-700 shadow-lg transition hover:bg-blue-50"
            >
              Browse Kursus
            </Link>
            <Link
              href={NAV.LOGIN}
              className="rounded-xl border border-white/40 px-8 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:border-white/70 hover:bg-white/10"
            >
              Masuk ke Akun
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats ───────────────────────────────────────────────────────────── */}
      <section className="border-b border-slate-100 bg-slate-50 py-12">
        <div className="container-app">
          <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label}>
                <div className="text-3xl font-extrabold text-blue-600 sm:text-4xl">
                  {s.value}
                </div>
                <div className="mt-1 text-sm font-medium text-slate-500">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Courses ─────────────────────────────────────────────────── */}
      <section className="section">
        <div className="container-app">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Kursus Unggulan
              </h2>
              <p className="mt-2 text-slate-500">
                Pilihan terpopuler dari ribuan pelajar kami
              </p>
            </div>
            <Link
              href={NAV.COURSES}
              className="hidden text-sm font-semibold text-blue-600 hover:underline sm:block"
            >
              Lihat Semua →
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((course) => (
                <Link
                  key={course.id}
                  href={NAV.COURSE_DETAIL(course.slug)}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="relative h-40 overflow-hidden bg-gradient-to-br from-blue-100 to-indigo-100">
                    {course.thumbnail ? (
                      <Image
                        src={course.thumbnail}
                        alt={course.title}
                        fill
                        className="object-cover transition group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl">
                        📚
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-blue-600 px-2.5 py-1 text-xs font-medium text-white">
                      {LEVEL_LABEL[course.level] ?? course.level}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="line-clamp-2 font-semibold text-slate-900 group-hover:text-blue-600">
                      {course.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {course.mentor.name}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm font-bold text-blue-600">
                        {formatRupiah(course.price)}
                      </span>
                      <span className="text-xs text-slate-400">
                        {course._count.enrollments} siswa
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center text-slate-400">
              Kursus unggulan akan segera hadir
            </div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <Link
              href={NAV.COURSES}
              className="inline-block rounded-lg border border-blue-600 px-6 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
            >
              Lihat Semua Kursus
            </Link>
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────────────── */}
      <section className="section bg-slate-50">
        <div className="container-app">
          <div className="mb-12 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Cara Kerjanya
            </h2>
            <p className="mt-2 text-slate-500">
              3 langkah mudah untuk mulai belajar
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.step}
                className="relative rounded-2xl bg-white p-8 shadow-sm"
              >
                <div className="mb-4 text-4xl font-black text-blue-100">
                  {step.step}
                </div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────────── */}
      <section className="section">
        <div className="container-app">
          <div className="mb-12 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Kata Mereka
            </h2>
            <p className="mt-2 text-slate-500">
              Ribuan pelajar sudah membuktikannya
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <p className="text-sm leading-relaxed text-slate-600">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {t.name}
                    </div>
                    <div className="text-xs text-slate-500">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────────────────────── */}
      <section className="section bg-gradient-to-r from-blue-600 to-indigo-700">
        <div className="container-app text-center text-white">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Mulai Belajar Sekarang
          </h2>
          <p className="mt-3 text-blue-100">
            Bergabunglah dengan 500+ pelajar yang sudah mengubah karier mereka
          </p>
          <Link
            href={NAV.REGISTER}
            className="mt-8 inline-block rounded-xl bg-white px-8 py-4 text-base font-semibold text-blue-700 shadow-lg transition hover:bg-blue-50"
          >
            Daftar Gratis Sekarang
          </Link>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-200 bg-slate-900 py-12 text-slate-400">
        <div className="container-app flex flex-col items-center justify-between gap-4 text-center text-sm md:flex-row md:text-left">
          <div className="text-lg font-bold text-white">
            Academy<span className="text-blue-400">Hub</span>
          </div>
          <p>© {new Date().getFullYear()} AcademyHub. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-white">
              Kebijakan Privasi
            </Link>
            <Link href="#" className="hover:text-white">
              Syarat & Ketentuan
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

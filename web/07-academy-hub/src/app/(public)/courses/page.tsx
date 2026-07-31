import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getCourses } from "@/actions/course";
import { ROUTES } from "@/constants/routes";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Kursus",
  description: "Temukan kursus terbaik untuk akselerasi karier digitalmu.",
};

const LEVELS = [
  { value: "BEGINNER", label: "Pemula" },
  { value: "INTERMEDIATE", label: "Menengah" },
  { value: "ADVANCED", label: "Mahir" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "price_asc", label: "Termurah" },
  { value: "price_desc", label: "Termahal" },
  { value: "popular", label: "Terpopuler" },
];

const LEVEL_LABEL: Record<string, string> = {
  BEGINNER: "Pemula",
  INTERMEDIATE: "Menengah",
  ADVANCED: "Mahir",
};

interface PageProps {
  searchParams: Promise<{
    search?: string;
    level?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function CoursesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const search = params.search ?? "";
  const level = params.level ?? "";
  const sort = (params.sort as "newest" | "price_asc" | "price_desc" | "popular") ?? "newest";
  const page = Math.max(1, parseInt(params.page ?? "1", 10));

  const { items: courses, ...pagination } = await getCourses({
    search: search || undefined,
    level: level as "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | undefined || undefined,
    sort,
    page,
    pageSize: 12,
  });

  function buildUrl(overrides: Record<string, string | number>) {
    const p = new URLSearchParams();
    if (search) p.set("search", search);
    if (level) p.set("level", level);
    if (sort !== "newest") p.set("sort", sort);
    Object.entries(overrides).forEach(([k, v]) => {
      if (v) p.set(k, String(v));
      else p.delete(k);
    });
    const q = p.toString();
    return `/courses${q ? `?${q}` : ""}`;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* ── Navbar ──────────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="container-app flex h-16 items-center justify-between">
          <Link href={ROUTES.HOME} className="text-xl font-bold text-blue-600">
            Academy<span className="text-slate-900">Hub</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href={ROUTES.LOGIN} className="text-sm text-slate-600 hover:text-blue-600">
              Masuk
            </Link>
            <Link
              href={ROUTES.REGISTER}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Daftar
            </Link>
          </div>
        </div>
      </nav>

      <div className="container-app py-10">
        {/* ── Page header ─────────────────────────────────────────────────── */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Katalog Kursus
          </h1>
          <p className="mt-1 text-slate-500">
            {pagination ? `${pagination.total} kursus tersedia` : "Memuat kursus..."}
          </p>
        </div>

        {/* ── Search bar ──────────────────────────────────────────────────── */}
        <form className="mb-8 flex gap-3">
          <div className="relative flex-1">
            <svg
              className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Cari kursus..."
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Cari
          </button>
        </form>

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* ── Sidebar filters ─────────────────────────────────────────────── */}
          <aside className="lg:w-56 lg:shrink-0">
            {/* Level filter */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="mb-4 text-sm font-semibold text-slate-900">Level</h3>
              <div className="space-y-2">
                <Link
                  href={buildUrl({ level: "", page: "1" })}
                  className={`block rounded-lg px-3 py-2 text-sm transition ${
                    !level
                      ? "bg-blue-50 font-medium text-blue-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Semua Level
                </Link>
                {LEVELS.map((l) => (
                  <Link
                    key={l.value}
                    href={buildUrl({ level: l.value, page: "1" })}
                    className={`block rounded-lg px-3 py-2 text-sm transition ${
                      level === l.value
                        ? "bg-blue-50 font-medium text-blue-700"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          {/* ── Course grid ─────────────────────────────────────────────────── */}
          <main className="flex-1">
            {/* Sort bar */}
            <div className="mb-5 flex items-center justify-between">
              <span className="text-sm text-slate-500">
                Menampilkan {courses.length} dari {pagination?.total ?? 0} kursus
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500">Urutkan:</span>
                <div className="flex gap-1">
                  {SORT_OPTIONS.map((opt) => (
                    <Link
                      key={opt.value}
                      href={buildUrl({ sort: opt.value, page: "1" })}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        sort === opt.value
                          ? "bg-blue-600 text-white"
                          : "border border-slate-300 text-slate-600 hover:border-blue-400"
                      }`}
                    >
                      {opt.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {courses.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-20 text-slate-400">
                <div className="mb-3 text-5xl">📚</div>
                <p className="text-sm">Tidak ada kursus yang ditemukan</p>
                <Link
                  href="/courses"
                  className="mt-4 text-sm text-blue-600 hover:underline"
                >
                  Reset filter
                </Link>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {courses.map((course) => (
                  <Link
                    key={course.id}
                    href={ROUTES.COURSE(course.slug)}
                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="relative h-44 overflow-hidden bg-gradient-to-br from-blue-100 to-indigo-100">
                      {course.thumbnail ? (
                        <Image
                          src={course.thumbnail}
                          alt={course.title}
                          fill
                          className="object-cover transition group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-4xl">
                          📖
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
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {course.shortDesc}
                      </p>
                      <div className="mt-2 text-xs text-slate-400">
                        {course.mentor.name}
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <span className="text-base font-bold text-blue-600">
                            {formatRupiah(course.price)}
                          </span>
                          {course.originalPrice && course.originalPrice > course.price && (
                            <span className="ml-2 text-xs text-slate-400 line-through">
                              {formatRupiah(course.originalPrice)}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-400">
                          {course._count.enrollments} siswa
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* ── Pagination ──────────────────────────────────────────────── */}
            {pagination && pagination.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                {page > 1 && (
                  <Link
                    href={buildUrl({ page: page - 1 })}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:border-blue-400 hover:text-blue-600"
                  >
                    ← Sebelumnya
                  </Link>
                )}
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  const pageNum = Math.max(1, Math.min(pagination.totalPages - 4, page - 2)) + i;
                  return (
                    <Link
                      key={pageNum}
                      href={buildUrl({ page: pageNum })}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                        pageNum === page
                          ? "bg-blue-600 text-white"
                          : "border border-slate-300 text-slate-600 hover:border-blue-400"
                      }`}
                    >
                      {pageNum}
                    </Link>
                  );
                })}
                {page < pagination.totalPages && (
                  <Link
                    href={buildUrl({ page: page + 1 })}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:border-blue-400 hover:text-blue-600"
                  >
                    Selanjutnya →
                  </Link>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

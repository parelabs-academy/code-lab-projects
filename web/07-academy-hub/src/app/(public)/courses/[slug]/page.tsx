import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getCourseBySlug } from "@/actions/course";
import { formatRupiah } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: "Kursus tidak ditemukan" };

  return {
    title: course.title,
    description: course.shortDesc,
    openGraph: {
      title: course.title,
      description: course.shortDesc,
      images: course.thumbnail ? [course.thumbnail] : [],
    },
  };
}

const LEVEL_LABEL: Record<string, string> = {
  BEGINNER: "Pemula",
  INTERMEDIATE: "Menengah",
  ADVANCED: "Mahir",
};

const LESSON_TYPE_ICON: Record<string, string> = {
  VIDEO: "🎬",
  ARTICLE: "📄",
  QUIZ: "📝",
};

export default async function CourseDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);

  if (!course) notFound();

  const totalLessons = course.lessons.length;
  const freeLessons = course.lessons.filter((l) => l.isFree).length;
  const discount =
    course.originalPrice && course.originalPrice > course.price
      ? Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)
      : null;

  return (
    <div className="min-h-screen bg-white">
      {/* ── Navbar ──────────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="container-app flex h-16 items-center justify-between">
          <Link href={ROUTES.HOME} className="text-xl font-bold text-blue-600">
            Academy<span className="text-slate-900">Hub</span>
          </Link>
          <div className="flex gap-3">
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

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white">
        <div className="container-app py-10 lg:flex lg:gap-8">
          <div className="flex-1">
            {/* Breadcrumb */}
            <div className="mb-4 flex items-center gap-2 text-xs text-slate-400">
              <Link href={ROUTES.COURSES} className="hover:text-white">
                Kursus
              </Link>
              <span>/</span>
              <span className="text-slate-300">{LEVEL_LABEL[course.level]}</span>
            </div>

            <h1 className="text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
              {course.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              {course.shortDesc}
            </p>

            {/* Meta */}
            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-slate-300">
              <span className="rounded-full bg-yellow-500/20 px-3 py-1 text-xs font-medium text-yellow-300">
                {LEVEL_LABEL[course.level]}
              </span>
              <span>📚 {totalLessons} pelajaran</span>
              <span>⏱ {course.totalDuration} menit</span>
              <span>👥 {course._count.enrollments} siswa</span>
              {freeLessons > 0 && (
                <span>🆓 {freeLessons} preview gratis</span>
              )}
            </div>

            {/* Instructor */}
            <div className="mt-6 flex items-center gap-3">
              <div className="relative h-10 w-10 overflow-hidden rounded-full bg-blue-600">
                {course.mentor.image ? (
                  <Image
                    src={course.mentor.image}
                    alt={course.mentor.name ?? "Mentor"}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm font-bold text-white">
                    {(course.mentor.name ?? "M")[0]}
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs text-slate-400">Instruktur</p>
                <p className="text-sm font-medium">{course.mentor.name}</p>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Terakhir diperbarui:{" "}
              {new Date(course.updatedAt).toLocaleDateString("id-ID", {
                year: "numeric",
                month: "long",
              })}
            </p>
          </div>

          {/* Thumbnail (desktop) */}
          <div className="hidden shrink-0 lg:block lg:w-80">
            <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-800">
              {course.thumbnail ? (
                <Image
                  src={course.thumbnail}
                  alt={course.title}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-6xl">
                  📚
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Content + Sidebar ───────────────────────────────────────────────── */}
      <div className="container-app py-10 lg:flex lg:gap-8">
        {/* Main content */}
        <div className="flex-1 space-y-10">
          {/* What you'll learn */}
          {course.tags && course.tags.length > 0 && (
            <section className="rounded-2xl border border-slate-200 p-6">
              <h2 className="mb-4 text-lg font-bold text-slate-900">
                Yang Akan Kamu Pelajari
              </h2>
              <div className="grid gap-2 sm:grid-cols-2">
                {course.tags.map((tag) => (
                  <div key={tag} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="mt-0.5 text-green-500">✓</span>
                    <span>{tag}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Curriculum */}
          <section>
            <h2 className="mb-4 text-lg font-bold text-slate-900">
              Kurikulum Kursus
            </h2>
            <p className="mb-4 text-sm text-slate-500">
              {totalLessons} pelajaran · {course.totalDuration} menit total
            </p>
            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200">
              {course.lessons.map((lesson, idx) => (
                <div
                  key={lesson.id}
                  className="flex items-center gap-4 px-5 py-3.5 text-sm hover:bg-slate-50"
                >
                  <span className="w-6 text-center text-slate-400">{idx + 1}</span>
                  <span className="text-base">
                    {LESSON_TYPE_ICON[lesson.type] ?? "📄"}
                  </span>
                  <span className="flex-1 text-slate-800">{lesson.title}</span>
                  {lesson.isFree && (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                      Gratis
                    </span>
                  )}
                  <span className="text-slate-400">{lesson.duration} mnt</span>
                </div>
              ))}
            </div>
          </section>

          {/* Instructor */}
          <section>
            <h2 className="mb-4 text-lg font-bold text-slate-900">Instruktur</h2>
            <div className="flex items-start gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-blue-600">
                {course.mentor.image ? (
                  <Image
                    src={course.mentor.image}
                    alt={course.mentor.name ?? "Mentor"}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xl font-bold text-white">
                    {(course.mentor.name ?? "M")[0]}
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">
                  {course.mentor.name}
                </h3>
                {course.mentor.bio && (
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {course.mentor.bio}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* ── Sticky price card ───────────────────────────────────────────── */}
        <aside className="mt-8 lg:mt-0 lg:w-80 lg:shrink-0">
          <div className="sticky top-20 overflow-hidden rounded-2xl border border-slate-200 shadow-lg">
            {/* Thumbnail (mobile) */}
            <div className="relative aspect-video overflow-hidden bg-slate-100 lg:hidden">
              {course.thumbnail ? (
                <Image
                  src={course.thumbnail}
                  alt={course.title}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-4xl">
                  📚
                </div>
              )}
            </div>

            <div className="p-6">
              {/* Price */}
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-slate-900">
                  {formatRupiah(course.price)}
                </span>
                {discount && (
                  <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-700">
                    -{discount}%
                  </span>
                )}
              </div>
              {course.originalPrice && course.originalPrice > course.price && (
                <p className="mt-1 text-sm text-slate-400 line-through">
                  {formatRupiah(course.originalPrice)}
                </p>
              )}

              {/* CTA */}
              <Link
                href={ROUTES.STUDENT.CHECKOUT}
                className="mt-4 block w-full rounded-xl bg-blue-600 py-3.5 text-center text-sm font-bold text-white shadow transition hover:bg-blue-700"
              >
                Daftar Sekarang
              </Link>

              {/* Features */}
              <ul className="mt-5 space-y-2 text-sm text-slate-600">
                {[
                  `${totalLessons} pelajaran lengkap`,
                  `${course.totalDuration} menit konten`,
                  "Akses selamanya",
                  "Sertifikat penyelesaian",
                  "AI Tutor 24/7",
                  freeLessons > 0
                    ? `${freeLessons} pelajaran gratis`
                    : null,
                ]
                  .filter(Boolean)
                  .map((feature) => (
                    <li key={feature} className="flex items-center gap-2">
                      <svg
                        className="h-4 w-4 text-green-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      {feature}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

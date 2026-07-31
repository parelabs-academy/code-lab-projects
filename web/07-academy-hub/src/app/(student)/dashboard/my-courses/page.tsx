import { auth } from "@/lib/auth";
import { getUserEnrollments } from "@/actions/enrollment";
import Link from "next/link";
import Image from "next/image";
import { ROUTES } from "@/constants/routes";

export const dynamic = "force-dynamic";

export const metadata = { title: "Kursus Saya" };

export default async function MyCoursesPage() {
  const session = await auth();
  const userId = session!.user!.id!;
  const enrollments = await getUserEnrollments(userId);

  const inProgress = enrollments.filter((e) => e.status === "ACTIVE");
  const completed = enrollments.filter((e) => e.status === "COMPLETED");

  function CourseCard({
    enrollment,
  }: {
    enrollment: (typeof enrollments)[0];
  }) {
    const firstLesson = enrollment.course.lessons[0];
    const isComplete = enrollment.status === "COMPLETED";

    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-40 overflow-hidden bg-slate-100">
          {enrollment.course.thumbnail ? (
            <Image
              src={enrollment.course.thumbnail}
              alt={enrollment.course.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl">
              📚
            </div>
          )}
        </div>
        <div className="p-5">
          <h3 className="line-clamp-2 font-semibold text-slate-900">
            {enrollment.course.title}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {enrollment.course.mentor.name}
          </p>

          {/* Progress */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                {enrollment.completedLessonCount} / {enrollment.course.lessons.length} pelajaran
              </span>
              <span className="font-medium text-blue-600">
                {enrollment.progressPercent}%
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${enrollment.progressPercent}%` }}
              />
            </div>
          </div>

          {/* CTA */}
          <div className="mt-4">
            {isComplete ? (
              <div className="flex gap-2">
                {firstLesson && (
                  <Link
                    href={ROUTES.STUDENT.LEARN(
                      enrollment.course.slug,
                      firstLesson.slug,
                    )}
                    className="flex-1 rounded-lg border border-blue-600 py-2 text-center text-sm font-medium text-blue-600 hover:bg-blue-50"
                  >
                    Ulangi
                  </Link>
                )}
                <Link
                  href={ROUTES.STUDENT.CERTIFICATES}
                  className="flex-1 rounded-lg bg-green-600 py-2 text-center text-sm font-medium text-white hover:bg-green-700"
                >
                  🏆 Sertifikat
                </Link>
              </div>
            ) : firstLesson ? (
              <Link
                href={ROUTES.STUDENT.LEARN(
                  enrollment.course.slug,
                  firstLesson.slug,
                )}
                className="block w-full rounded-lg bg-blue-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-blue-700"
              >
                {enrollment.progressPercent === 0
                  ? "Mulai Belajar"
                  : "Lanjut Belajar"}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Kursus Saya</h1>
        <p className="mt-1 text-slate-500">
          {enrollments.length} kursus terdaftar
        </p>
      </div>

      {/* ── In Progress ─────────────────────────────────────────────────────── */}
      <section>
        <h2 className="mb-4 text-base font-bold text-slate-900">
          Sedang Dipelajari ({inProgress.length})
        </h2>
        {inProgress.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 py-14 text-slate-400">
            <span className="mb-2 text-4xl">📖</span>
            <p className="text-sm">Belum ada kursus yang sedang dipelajari</p>
            <Link
              href={ROUTES.COURSES}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Jelajahi Kursus
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {inProgress.map((e) => (
              <CourseCard key={e.id} enrollment={e} />
            ))}
          </div>
        )}
      </section>

      {/* ── Completed ───────────────────────────────────────────────────────── */}
      {completed.length > 0 && (
        <section>
          <h2 className="mb-4 text-base font-bold text-slate-900">
            Sudah Selesai ({completed.length})
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {completed.map((e) => (
              <CourseCard key={e.id} enrollment={e} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserEnrollments } from "@/actions/enrollment";
import { getUserPoints } from "@/actions/points";
import Link from "next/link";
import Image from "next/image";
import { ROUTES } from "@/constants/routes";
import { formatRelativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Dashboard" };

async function getDashboardData(userId: string) {
  const [enrollments, pointsSummary, certificates, recentActivity] =
    await Promise.all([
      getUserEnrollments(userId),
      getUserPoints(userId),
      prisma.certificate.count({ where: { userId } }),
      prisma.pointLedger.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  const completedCourses = enrollments.filter(
    (e) => e.status === "COMPLETED",
  ).length;

  const totalLessonsCompleted = await prisma.lessonProgress.count({
    where: { userId, isCompleted: true },
  });

  return {
    enrollments,
    completedCourses,
    totalLessonsCompleted,
    pointsSummary,
    certificates,
    recentActivity,
  };
}

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user!.id!;
  const userName = session!.user!.name ?? "Student";

  const {
    enrollments,
    totalLessonsCompleted,
    pointsSummary,
    certificates,
    recentActivity,
  } = await getDashboardData(userId);

  const inProgress = enrollments.filter((e) => e.status === "ACTIVE").slice(0, 3);

  return (
    <div className="space-y-8">
      {/* ── Greeting ──────────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Halo, {userName.split(" ")[0]}! 👋
        </h1>
        <p className="mt-1 text-slate-500">
          Selamat belajar. Terus semangat!
        </p>
      </div>

      {/* ── Stats row ─────────────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Kursus Diikuti",
            value: enrollments.length,
            icon: "📚",
            color: "bg-blue-50 text-blue-600",
          },
          {
            label: "Pelajaran Selesai",
            value: totalLessonsCompleted,
            icon: "✅",
            color: "bg-green-50 text-green-600",
          },
          {
            label: "Poin Balance",
            value: pointsSummary.balance,
            icon: "⭐",
            color: "bg-yellow-50 text-yellow-600",
          },
          {
            label: "Sertifikat",
            value: certificates,
            icon: "🏆",
            color: "bg-purple-50 text-purple-600",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className={`mb-3 inline-flex rounded-xl p-2.5 ${stat.color}`}>
              <span className="text-xl">{stat.icon}</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {stat.value}
            </div>
            <div className="mt-1 text-sm text-slate-500">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ── In-progress courses ─────────────────────────────────────────── */}
        <div className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Lanjutkan Belajar
            </h2>
            <Link
              href={ROUTES.STUDENT.MY_COURSES}
              className="text-sm text-blue-600 hover:underline"
            >
              Lihat semua →
            </Link>
          </div>

          {inProgress.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-12 text-center text-slate-400">
              <span className="mb-3 text-4xl">📖</span>
              <p className="text-sm">Belum ada kursus yang diikuti</p>
              <Link
                href={ROUTES.COURSES}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Jelajahi Kursus
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {inProgress.map((enrollment) => {
                const firstLesson = enrollment.course.lessons[0];
                return (
                  <div
                    key={enrollment.id}
                    className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4"
                  >
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {enrollment.course.thumbnail ? (
                        <Image
                          src={enrollment.course.thumbnail}
                          alt={enrollment.course.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-2xl">
                          📚
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold text-slate-900">
                        {enrollment.course.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {enrollment.completedLessonCount} / {enrollment.course.lessons.length} pelajaran
                      </p>
                      {/* Progress bar */}
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-blue-600 transition-all"
                          style={{ width: `${enrollment.progressPercent}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-blue-600 font-medium">
                        {enrollment.progressPercent}%
                      </p>
                    </div>
                    {firstLesson && (
                      <Link
                        href={ROUTES.STUDENT.LEARN(
                          enrollment.course.slug,
                          firstLesson.slug,
                        )}
                        className="shrink-0 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Lanjut
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Points widget + Recent activity ─────────────────────────────── */}
        <div className="space-y-6">
          {/* Points */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Poin Kamu</h2>
              <Link
                href={ROUTES.STUDENT.POINTS}
                className="text-xs text-blue-600 hover:underline"
              >
                Detail →
              </Link>
            </div>
            <div className="mt-3 text-3xl font-extrabold text-yellow-500">
              ⭐ {pointsSummary.balance}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-500">
              <div>
                <span className="text-green-600 font-medium">+{pointsSummary.totalEarned}</span> didapat
              </div>
              <div>
                <span className="text-red-500 font-medium">-{pointsSummary.totalRedeemed}</span> dipakai
              </div>
            </div>
          </div>

          {/* Recent activity */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 text-sm font-bold text-slate-900">
              Aktivitas Terbaru
            </h2>
            {recentActivity.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada aktivitas</p>
            ) : (
              <div className="space-y-3">
                {recentActivity.map((item) => (
                  <div key={item.id} className="flex items-start gap-3">
                    <span className="text-sm">
                      {item.type === "EARNED" ? "⭐" : "💸"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-700">{item.reason}</p>
                      <p className="text-xs text-slate-400">
                        {formatRelativeTime(item.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-xs font-bold ${
                        item.type === "EARNED"
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
                      {item.type === "EARNED" ? "+" : "-"}{item.points}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

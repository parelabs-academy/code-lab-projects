import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Dashboard Mentor" };

export default async function MentorDashboardPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const [courses, totalStudents, revenueResult, recentEnrollments] =
    await Promise.all([
      prisma.course.findMany({
        where: { mentorId: userId },
        include: {
          _count: { select: { enrollments: true, lessons: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.enrollment.count({
        where: { course: { mentorId: userId } },
      }),
      prisma.transaction.aggregate({
        where: {
          course: { mentorId: userId },
          status: "SUCCESS",
        },
        _sum: { amount: true },
      }),
      prisma.enrollment.findMany({
        where: { course: { mentorId: userId } },
        include: {
          user: { select: { name: true, email: true, image: true } },
          course: { select: { title: true } },
        },
        orderBy: { enrolledAt: "desc" },
        take: 10,
      }),
    ]);

  const totalRevenue = revenueResult._sum.amount ?? 0;
  const publishedCourses = courses.filter((c) => c.status === "PUBLISHED").length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Dashboard Mentor
        </h1>
        <p className="mt-1 text-slate-500">
          Halo, {session!.user!.name ?? "Mentor"}! Kelola kursus dan pantau perkembangan siswa kamu.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Kursus",
            value: courses.length,
            sub: `${publishedCourses} dipublish`,
            icon: "📚",
            color: "bg-blue-50 text-blue-600",
          },
          {
            label: "Total Siswa",
            value: totalStudents,
            icon: "👥",
            color: "bg-green-50 text-green-600",
          },
          {
            label: "Total Revenue",
            value: formatRupiah(totalRevenue),
            icon: "💰",
            color: "bg-yellow-50 text-yellow-600",
          },
          {
            label: "Kursus Aktif",
            value: publishedCourses,
            icon: "✅",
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
            <div className="text-xl font-bold text-slate-900">{stat.value}</div>
            <div className="mt-0.5 text-sm text-slate-500">{stat.label}</div>
            {stat.sub && (
              <div className="mt-1 text-xs text-slate-400">{stat.sub}</div>
            )}
          </div>
        ))}
      </div>

      {/* Course list */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Kursus Saya</h2>
          <Link
            href={ROUTES.MENTOR.CREATE_COURSE}
            className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
          >
            + Buat Kursus Baru
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center text-slate-400">
            <p className="text-sm">Belum ada kursus</p>
            <Link
              href={ROUTES.MENTOR.CREATE_COURSE}
              className="mt-3 inline-block rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
            >
              Buat Kursus Pertama
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500">
                    Judul
                  </th>
                  <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">
                    Status
                  </th>
                  <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">
                    Siswa
                  </th>
                  <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">
                    Pelajaran
                  </th>
                  <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map((course) => (
                  <tr key={course.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{course.title}</p>
                      <p className="text-xs text-slate-400">{course.level}</p>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          course.status === "PUBLISHED"
                            ? "bg-green-100 text-green-700"
                            : course.status === "DRAFT"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {course.status === "PUBLISHED"
                          ? "Dipublish"
                          : course.status === "DRAFT"
                            ? "Draft"
                            : "Diarsipkan"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center text-slate-700">
                      {course._count.enrollments}
                    </td>
                    <td className="px-5 py-3.5 text-center text-slate-700">
                      {course._count.lessons}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <Link
                        href={ROUTES.MENTOR.EDIT_COURSE(course.id)}
                        className="rounded-lg border border-purple-300 px-3 py-1.5 text-xs font-medium text-purple-700 hover:bg-purple-50"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent enrollments */}
      {recentEnrollments.length > 0 && (
        <section>
          <h2 className="mb-4 text-base font-bold text-slate-900">
            Pendaftaran Terbaru
          </h2>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {recentEnrollments.map((enrollment) => (
              <div
                key={enrollment.id}
                className="flex items-center gap-4 px-5 py-3.5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                  {(enrollment.user.name ?? enrollment.user.email ?? "U").charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">
                    {enrollment.user.name ?? enrollment.user.email}
                  </p>
                  <p className="text-xs text-slate-500">
                    {enrollment.course.title}
                  </p>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(enrollment.enrolledAt).toLocaleDateString("id-ID")}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

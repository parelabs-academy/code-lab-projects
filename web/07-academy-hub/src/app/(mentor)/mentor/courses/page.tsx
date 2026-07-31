import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Kursus Saya — Mentor" };

export default async function MentorCoursesPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const courses = await prisma.course.findMany({
    where: { mentorId: userId },
    include: {
      _count: { select: { enrollments: true, lessons: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kursus Saya</h1>
          <p className="mt-1 text-slate-500">{courses.length} kursus</p>
        </div>
        <Link
          href={ROUTES.MENTOR.CREATE_COURSE}
          className="rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
        >
          + Buat Kursus
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 py-16 text-slate-400">
          <span className="mb-2 text-4xl">📚</span>
          <p className="text-sm">Belum ada kursus</p>
          <Link
            href={ROUTES.MENTOR.CREATE_COURSE}
            className="mt-4 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
          >
            Buat Kursus Pertama
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500">Kursus</th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">Status</th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500">Harga</th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">Siswa</th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">Pelajaran</th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">Aksi</th>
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
                      {course.status === "PUBLISHED" ? "Aktif" : course.status === "DRAFT" ? "Draft" : "Arsip"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-medium text-slate-900">
                    {formatRupiah(course.price)}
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
    </div>
  );
}

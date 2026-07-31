import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import Link from "next/link";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin — Kursus" };

interface PageProps {
  searchParams: Promise<{ status?: string; page?: string }>;
}

const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
  { value: "", label: "Semua" },
  { value: "PUBLISHED", label: "Dipublish" },
  { value: "DRAFT", label: "Draft" },
  { value: "ARCHIVED", label: "Diarsipkan" },
];

const LEVEL_LABEL: Record<string, string> = {
  BEGINNER: "Pemula",
  INTERMEDIATE: "Menengah",
  ADVANCED: "Mahir",
};

export default async function AdminCoursesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const statusFilter = params.status ?? "";
  const page = Math.max(1, parseInt(params.page ?? "1", 10));

  const where = statusFilter
    ? { status: statusFilter as "PUBLISHED" | "DRAFT" | "ARCHIVED" }
    : {};

  const [courses, total] = await Promise.all([
    prisma.course.findMany({
      where,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      orderBy: { createdAt: "desc" },
      include: {
        mentor: { select: { name: true } },
        _count: { select: { enrollments: true, lessons: true } },
      },
    }),
    prisma.course.count({ where }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  function buildUrl(overrides: Record<string, string | number>) {
    const p = new URLSearchParams();
    if (statusFilter) p.set("status", statusFilter);
    if (page > 1) p.set("page", String(page));
    Object.entries(overrides).forEach(([k, v]) => {
      if (v) p.set(k, String(v));
      else p.delete(k);
    });
    return `/admin/courses${p.toString() ? `?${p.toString()}` : ""}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manajemen Kursus</h1>
        <p className="mt-1 text-slate-500">{total} kursus ditemukan</p>
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.map((opt) => (
          <a
            key={opt.value}
            href={buildUrl({ status: opt.value, page: "1" })}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              statusFilter === opt.value
                ? "bg-red-600 text-white"
                : "border border-slate-300 text-slate-600 hover:border-red-400"
            }`}
          >
            {opt.label}
          </a>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500">Judul</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500">Mentor</th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">Level</th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500">Harga</th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">Status</th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">Siswa</th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500">Dibuat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5">
                    <Link
                      href={`/courses/${course.slug}`}
                      className="font-medium text-slate-900 hover:text-blue-600"
                    >
                      {course.title.length > 40
                        ? course.title.slice(0, 40) + "…"
                        : course.title}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{course.mentor.name}</td>
                  <td className="px-5 py-3.5 text-center text-xs text-slate-500">
                    {LEVEL_LABEL[course.level]}
                  </td>
                  <td className="px-5 py-3.5 text-right font-medium text-slate-900">
                    {formatRupiah(course.price)}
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
                  <td className="px-5 py-3.5 text-right text-xs text-slate-400">
                    {new Date(course.createdAt).toLocaleDateString("id-ID")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <a
              href={buildUrl({ page: page - 1 })}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:border-red-400"
            >
              ← Sebelumnya
            </a>
          )}
          <span className="text-sm text-slate-500">Halaman {page} dari {totalPages}</span>
          {page < totalPages && (
            <a
              href={buildUrl({ page: page + 1 })}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:border-red-400"
            >
              Selanjutnya →
            </a>
          )}
        </div>
      )}
    </div>
  );
}

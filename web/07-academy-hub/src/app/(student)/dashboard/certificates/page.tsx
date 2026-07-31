import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";

export const dynamic = "force-dynamic";

export const metadata = { title: "Sertifikat Saya" };

export default async function CertificatesPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const certificates = await prisma.certificate.findMany({
    where: { userId },
    include: {
      course: {
        select: { id: true, slug: true, title: true, thumbnail: true, level: true },
      },
    },
    orderBy: { issuedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Sertifikat Saya</h1>
        <p className="mt-1 text-slate-500">
          {certificates.length} sertifikat diperoleh
        </p>
      </div>

      {certificates.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 py-20 text-slate-400">
          <span className="mb-3 text-5xl">🏆</span>
          <p className="text-sm">Belum ada sertifikat</p>
          <p className="mt-1 text-xs">Selesaikan kursus untuk mendapatkan sertifikat</p>
          <Link
            href={ROUTES.COURSES}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Jelajahi Kursus
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="overflow-hidden rounded-2xl border-2 border-yellow-300 bg-gradient-to-br from-yellow-50 to-orange-50 p-6 shadow-sm"
            >
              <div className="mb-4 text-4xl text-center">🏆</div>
              <h3 className="text-center font-bold text-slate-900">
                {cert.course.title}
              </h3>
              <p className="mt-1 text-center text-xs text-slate-500">
                {cert.course.level}
              </p>
              <div className="mt-4 rounded-xl bg-white/70 px-4 py-2 text-center">
                <p className="text-xs text-slate-400">Kode Sertifikat</p>
                <p className="font-mono text-sm font-bold text-slate-800">
                  {cert.code}
                </p>
              </div>
              <p className="mt-3 text-center text-xs text-slate-400">
                Diterbitkan:{" "}
                {new Date(cert.issuedAt).toLocaleDateString("id-ID", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <Link
                href={`/courses/${cert.course.slug}`}
                className="mt-4 block w-full rounded-xl border border-yellow-400 py-2 text-center text-xs font-medium text-yellow-700 hover:bg-yellow-100"
              >
                Lihat Kursus
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

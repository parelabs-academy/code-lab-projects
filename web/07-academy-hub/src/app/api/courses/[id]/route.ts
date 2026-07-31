import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const course = await prisma.course.findUnique({
      where: { id, status: "PUBLISHED" },
      include: {
        mentor: {
          select: { id: true, name: true, image: true, email: true },
        },
        lessons: {
          orderBy: { order: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            order: true,
            type: true,
            duration: true,
            isFree: true,
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: "Kursus tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({
      ...course,
      enrollmentCount: course._count.enrollments,
    });
  } catch (error) {
    console.error("[GET /api/courses/[id]]", error);
    return NextResponse.json(
      { error: "Gagal mengambil data kursus" },
      { status: 500 },
    );
  }
}

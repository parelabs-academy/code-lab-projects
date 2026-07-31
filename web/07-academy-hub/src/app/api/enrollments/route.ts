import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { userId: session.user.id },
      include: {
        course: {
          include: {
            mentor: { select: { id: true, name: true, image: true } },
            _count: { select: { lessons: true } },
          },
        },
      },
      orderBy: { enrolledAt: "desc" },
    });

    // Attach progress per course
    const data = await Promise.all(
      enrollments.map(async (enrollment) => {
        const totalLessons = enrollment.course._count.lessons;
        const completedLessons =
          totalLessons > 0
            ? await prisma.lessonProgress.count({
                where: {
                  userId: session.user!.id!,
                  courseId: enrollment.courseId,
                  isCompleted: true,
                },
              })
            : 0;

        return {
          ...enrollment,
          progressPercent:
            totalLessons > 0
              ? Math.round((completedLessons / totalLessons) * 100)
              : 0,
          completedLessons,
          totalLessons,
        };
      }),
    );

    return NextResponse.json({ data });
  } catch (error) {
    console.error("[GET /api/enrollments]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { courseId, orderId } = (await req.json()) as {
      courseId: string;
      orderId: string;
    };

    if (!courseId || !orderId) {
      return NextResponse.json(
        { error: "courseId dan orderId diperlukan" },
        { status: 400 },
      );
    }

    // Verify transaction exists and is SUCCESS
    const transaction = await prisma.transaction.findUnique({
      where: { orderId },
    });

    if (!transaction || transaction.status !== "SUCCESS") {
      return NextResponse.json(
        { error: "Transaksi tidak valid atau belum selesai" },
        { status: 400 },
      );
    }

    if (transaction.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Idempotent upsert
    const enrollment = await prisma.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: session.user.id,
          courseId,
        },
      },
      update: {},
      create: {
        userId: session.user.id,
        courseId,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ data: enrollment }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/enrollments]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

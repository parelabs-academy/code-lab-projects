import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { POINT_REWARDS } from "@/constants/points";
import crypto from "crypto";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = req.nextUrl;
    const courseId = searchParams.get("courseId");

    if (!courseId) {
      return NextResponse.json({ error: "courseId diperlukan" }, { status: 400 });
    }

    const userId = session.user.id;

    const progressRecords = await prisma.lessonProgress.findMany({
      where: { userId, courseId },
    });

    // Return as a map of lessonId -> isCompleted
    const progress: Record<string, boolean> = {};
    for (const record of progressRecords) {
      progress[record.lessonId] = record.isCompleted;
    }

    return NextResponse.json({ progress });
  } catch (error) {
    console.error("[GET /api/progress]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      lessonId: string;
      courseId: string;
      isCompleted: boolean;
      watchedSeconds?: number;
    };

    const { lessonId, courseId, isCompleted, watchedSeconds = 0 } = body;

    if (!lessonId || !courseId) {
      return NextResponse.json(
        { error: "lessonId dan courseId diperlukan" },
        { status: 400 },
      );
    }

    const userId = session.user.id;

    // Check existing progress to determine if this is a first completion
    const existing = await prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });

    const isFirstCompletion = isCompleted && !existing?.isCompleted;

    // Upsert lesson progress
    const progress = await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: {
        isCompleted: isCompleted || existing?.isCompleted || false,
        completedAt:
          isFirstCompletion
            ? new Date()
            : existing?.completedAt ?? undefined,
        watchedSeconds: Math.max(watchedSeconds, existing?.watchedSeconds ?? 0),
      },
      create: {
        userId,
        lessonId,
        courseId,
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
        watchedSeconds,
      },
    });

    let pointsAwarded = 0;
    let courseCompleted = false;

    if (isFirstCompletion) {
      // Award points for lesson completion
      await prisma.pointLedger.create({
        data: {
          userId,
          points: POINT_REWARDS.LESSON_COMPLETED,
          type: "EARNED",
          reason: "Menyelesaikan pelajaran",
          referenceId: lessonId,
        },
      });
      pointsAwarded += POINT_REWARDS.LESSON_COMPLETED;

      // Check if all lessons in the course are completed
      const [totalLessons, completedLessons] = await Promise.all([
        prisma.lesson.count({ where: { courseId } }),
        prisma.lessonProgress.count({
          where: { userId, courseId, isCompleted: true },
        }),
      ]);

      if (totalLessons > 0 && completedLessons >= totalLessons) {
        courseCompleted = true;

        // Check if certificate already exists (idempotent)
        const certExists = await prisma.certificate.findFirst({
          where: { userId, courseId },
        });

        if (!certExists) {
          // Create certificate
          const certCode = `CERT-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
          await prisma.certificate.create({
            data: { userId, courseId, code: certCode },
          });

          // Award course completion points
          await prisma.pointLedger.create({
            data: {
              userId,
              points: POINT_REWARDS.COURSE_COMPLETED,
              type: "EARNED",
              reason: "Menyelesaikan kursus",
              referenceId: courseId,
            },
          });
          pointsAwarded += POINT_REWARDS.COURSE_COMPLETED;

          // Update enrollment status
          await prisma.enrollment.updateMany({
            where: { userId, courseId },
            data: { status: "COMPLETED", completedAt: new Date() },
          });
        }
      }
    }

    return NextResponse.json({ progress, pointsAwarded, courseCompleted });
  } catch (error) {
    console.error("[POST /api/progress]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

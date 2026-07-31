import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateQuiz } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as { lessonId: string };
    const { lessonId } = body;

    if (!lessonId) {
      return NextResponse.json({ error: "lessonId diperlukan" }, { status: 400 });
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { title: true, content: true },
    });

    if (!lesson) {
      return NextResponse.json(
        { error: "Pelajaran tidak ditemukan" },
        { status: 404 },
      );
    }

    if (!lesson.content) {
      return NextResponse.json(
        { error: "Pelajaran tidak memiliki konten untuk digenerate quiz" },
        { status: 400 },
      );
    }

    const questions = await generateQuiz(lesson.content, lesson.title);

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("[POST /api/ai/quiz]", error);
    return NextResponse.json(
      { error: "Gagal menggenerate quiz" },
      { status: 500 },
    );
  }
}

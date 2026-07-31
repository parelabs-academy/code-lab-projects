import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { streamAiTutor, type ChatMessage } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      messages: ChatMessage[];
      courseId: string;
    };

    const { messages, courseId } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "messages diperlukan" },
        { status: 400 },
      );
    }

    // Fetch course title for context
    let courseContext = "kursus online";
    if (courseId) {
      const course = await prisma.course.findUnique({
        where: { id: courseId },
        select: { title: true, shortDesc: true },
      });
      if (course) {
        courseContext = `${course.title} — ${course.shortDesc}`;
      }
    }

    const result = await streamAiTutor(messages, courseContext);

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("[POST /api/ai/tutor]", error);
    return NextResponse.json(
      { error: "Gagal menghubungi AI Tutor" },
      { status: 500 },
    );
  }
}

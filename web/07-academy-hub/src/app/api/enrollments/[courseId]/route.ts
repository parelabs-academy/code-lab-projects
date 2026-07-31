import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> },
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ enrolled: false }, { status: 401 });
    }

    const { courseId } = await params;

    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: session.user.id,
          courseId,
        },
      },
    });

    return NextResponse.json({ enrolled: !!enrollment, enrollment });
  } catch (error) {
    console.error("[GET /api/enrollments/[courseId]]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

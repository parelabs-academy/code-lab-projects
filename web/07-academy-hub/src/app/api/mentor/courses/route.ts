import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createCourse } from "@/actions/course";
import type { CreateCourseInput } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (role !== "MENTOR" && role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json() as CreateCourseInput;

    const result = await createCourse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(result.data, { status: 201 });
  } catch (error) {
    console.error("[POST /api/mentor/courses]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

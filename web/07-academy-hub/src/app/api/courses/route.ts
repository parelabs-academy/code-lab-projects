import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const search = searchParams.get("search") ?? undefined;
    const level = searchParams.get("level") ?? undefined;
    const sort = (searchParams.get("sort") as "newest" | "cheapest" | "expensive") ?? "newest";
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "12", 10)));

    const where = {
      status: "PUBLISHED" as const,
      ...(level && { level: level as "BEGINNER" | "INTERMEDIATE" | "ADVANCED" }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" as const } },
          { shortDesc: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    };

    const orderBy =
      sort === "cheapest"
        ? { price: "asc" as const }
        : sort === "expensive"
          ? { price: "desc" as const }
          : { createdAt: "desc" as const };

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          mentor: {
            select: { id: true, name: true, image: true },
          },
          _count: {
            select: { enrollments: true, lessons: true },
          },
        },
      }),
      prisma.course.count({ where }),
    ]);

    const data = courses.map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      shortDesc: c.shortDesc,
      thumbnail: c.thumbnail,
      price: c.price,
      originalPrice: c.originalPrice,
      level: c.level,
      totalDuration: c.totalDuration,
      isFeatured: c.isFeatured,
      mentor: c.mentor,
      enrollmentCount: c._count.enrollments,
      lessonCount: c._count.lessons,
      createdAt: c.createdAt,
    }));

    return NextResponse.json({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[GET /api/courses]", error);
    return NextResponse.json(
      { error: "Gagal mengambil data kursus" },
      { status: 500 },
    );
  }
}

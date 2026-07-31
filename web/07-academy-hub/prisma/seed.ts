/**
 * AcademyHub Database Seed
 *
 * Populates the database with realistic demo data for development and testing.
 * Run with: npm run db:seed
 */

import { PrismaClient, UserRole, CourseLevel, CourseStatus, LessonType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const BCRYPT_ROUNDS = 12;

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

// ---------------------------------------------------------------------------
// User Seeds
// ---------------------------------------------------------------------------

async function seedUsers() {
  console.log("  Seeding users...");

  const adminPassword = await hashPassword("Admin123!");
  const mentorPassword = await hashPassword("Mentor123!");
  const studentPassword = await hashPassword("Student123!");

  const admin = await prisma.user.upsert({
    where: { email: "admin@academyhub.id" },
    update: {},
    create: {
      email: "admin@academyhub.id",
      name: "Admin AcademyHub",
      password: adminPassword,
      role: UserRole.ADMIN,
      image: "https://ui-avatars.com/api/?name=Admin+AcademyHub&background=ef4444&color=fff",
      emailVerified: new Date(),
    },
  });

  const mentor1 = await prisma.user.upsert({
    where: { email: "mentor1@academyhub.id" },
    update: {},
    create: {
      email: "mentor1@academyhub.id",
      name: "Budi Santoso",
      password: mentorPassword,
      role: UserRole.MENTOR,
      image: "https://ui-avatars.com/api/?name=Budi+Santoso&background=2563eb&color=fff",
      emailVerified: new Date(),
    },
  });

  const mentor2 = await prisma.user.upsert({
    where: { email: "mentor2@academyhub.id" },
    update: {},
    create: {
      email: "mentor2@academyhub.id",
      name: "Sari Dewi",
      password: mentorPassword,
      role: UserRole.MENTOR,
      image: "https://ui-avatars.com/api/?name=Sari+Dewi&background=7c3aed&color=fff",
      emailVerified: new Date(),
    },
  });

  const studentData = [
    { name: "Andi Wijaya", email: "student1@academyhub.id" },
    { name: "Rina Kusuma", email: "student2@academyhub.id" },
    { name: "Doni Pratama", email: "student3@academyhub.id" },
    { name: "Maya Putri", email: "student4@academyhub.id" },
    { name: "Fajar Nugroho", email: "student5@academyhub.id" },
  ];

  const students = await Promise.all(
    studentData.map(({ name, email }, i) =>
      prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          email,
          name,
          password: studentPassword,
          role: UserRole.STUDENT,
          image: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=10b981&color=fff`,
          emailVerified: new Date(),
        },
      })
    )
  );

  console.log(`    Created admin: ${admin.email}`);
  console.log(`    Created mentors: ${mentor1.email}, ${mentor2.email}`);
  console.log(`    Created students: ${students.map((s) => s.email).join(", ")}`);

  return { admin, mentor1, mentor2, students };
}

// ---------------------------------------------------------------------------
// Course Seeds
// ---------------------------------------------------------------------------

async function seedCourses(mentor1Id: string, mentor2Id: string) {
  console.log("  Seeding courses...");

  // Course 1: AI & Web Development Bootcamp (ADVANCED)
  const course1 = await prisma.course.upsert({
    where: { slug: "ai-web-development-bootcamp" },
    update: {},
    create: {
      slug: "ai-web-development-bootcamp",
      title: "AI & Web Development Bootcamp",
      shortDesc:
        "Kuasai full-stack web development modern dengan Next.js, TypeScript, dan integrasi AI menggunakan Claude & GPT.",
      description: `Bootcamp intensif yang dirancang untuk membawa Anda dari pemula hingga developer profesional yang mampu membangun aplikasi web bertenaga AI.

Dalam kursus ini, Anda akan mempelajari:
- **Next.js 15** dengan App Router dan Server Components
- **TypeScript** untuk kode yang lebih aman dan maintainable
- **Prisma ORM** dengan PostgreSQL untuk database management
- **NextAuth v5** untuk autentikasi yang aman
- **Tailwind CSS** untuk UI yang responsif dan modern
- **Vercel AI SDK** untuk integrasi Claude dan GPT-4
- **Midtrans** untuk payment gateway Indonesia

Setiap modul dilengkapi dengan project nyata dan code review dari mentor berpengalaman.`,
      thumbnail:
        "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&auto=format&fit=crop",
      price: 3000000,
      originalPrice: 5000000,
      level: CourseLevel.ADVANCED,
      status: CourseStatus.PUBLISHED,
      isFeatured: true,
      totalDuration: 2400, // 40 hours
      tags: ["Next.js", "TypeScript", "AI", "Full-Stack", "React", "Prisma", "PostgreSQL"],
      mentorId: mentor1Id,
    },
  });

  // Course 2: Python & Data Science (INTERMEDIATE)
  const course2 = await prisma.course.upsert({
    where: { slug: "python-data-science" },
    update: {},
    create: {
      slug: "python-data-science",
      title: "Python & Data Science",
      shortDesc:
        "Pelajari Python, analisis data dengan Pandas, visualisasi dengan Matplotlib, dan machine learning dengan Scikit-learn.",
      description: `Kursus komprehensif Python untuk data science yang mencakup semua tools dan teknik yang digunakan oleh data scientist profesional.

Topik utama:
- **Python Fundamentals** — sintaks, OOP, dan best practices
- **NumPy & Pandas** — manipulasi dan analisis data
- **Matplotlib & Seaborn** — visualisasi data yang menarik
- **Scikit-learn** — machine learning dari regresi hingga klasifikasi
- **Jupyter Notebook** — environment analisis data interaktif
- **Studi Kasus Nyata** — analisis data e-commerce, prediksi harga, dan klasifikasi sentimen

Cocok untuk Anda yang ingin berkarir sebagai Data Analyst atau Data Scientist.`,
      thumbnail:
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop",
      price: 2000000,
      originalPrice: 3500000,
      level: CourseLevel.INTERMEDIATE,
      status: CourseStatus.PUBLISHED,
      isFeatured: true,
      totalDuration: 1800, // 30 hours
      tags: ["Python", "Data Science", "Machine Learning", "Pandas", "Scikit-learn"],
      mentorId: mentor2Id,
    },
  });

  // Course 3: WordPress & Digital Marketing (BEGINNER)
  const course3 = await prisma.course.upsert({
    where: { slug: "wordpress-digital-marketing" },
    update: {},
    create: {
      slug: "wordpress-digital-marketing",
      title: "WordPress & Digital Marketing",
      shortDesc:
        "Bangun website profesional dengan WordPress dan kuasai strategi digital marketing untuk mengembangkan bisnis online.",
      description: `Kursus lengkap untuk membangun kehadiran online yang kuat menggunakan WordPress dan digital marketing.

Yang akan Anda pelajari:
- **WordPress Setup** — instalasi, tema, dan plugin esensial
- **Desain Website** — membuat tampilan profesional tanpa coding
- **SEO On-Page** — optimasi konten untuk mesin pencari
- **Google Analytics** — memahami dan menganalisis traffic
- **Social Media Marketing** — strategi konten untuk Instagram, TikTok, dan Facebook
- **Email Marketing** — membangun dan mengelola mailing list
- **Google Ads** — iklan berbayar yang efektif

Ideal untuk pemilik bisnis, freelancer, dan siapa saja yang ingin memulai bisnis online.`,
      thumbnail:
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop",
      price: 2000000,
      originalPrice: 2500000,
      level: CourseLevel.BEGINNER,
      status: CourseStatus.PUBLISHED,
      isFeatured: false,
      totalDuration: 900, // 15 hours
      tags: ["WordPress", "Digital Marketing", "SEO", "Social Media", "Google Ads"],
      mentorId: mentor2Id,
    },
  });

  // Course 4: Basic Komputer & Office (BEGINNER)
  const course4 = await prisma.course.upsert({
    where: { slug: "basic-komputer-office" },
    update: {},
    create: {
      slug: "basic-komputer-office",
      title: "Basic Komputer & Office",
      shortDesc:
        "Kuasai dasar-dasar komputer dan Microsoft Office (Word, Excel, PowerPoint) untuk produktivitas kerja sehari-hari.",
      description: `Kursus fundamental untuk menguasai penggunaan komputer dan aplikasi Microsoft Office secara profesional.

Materi yang dibahas:
- **Dasar Komputer** — sistem operasi, file management, dan keamanan digital
- **Microsoft Word** — membuat dokumen profesional, mail merge, dan formatting lanjutan
- **Microsoft Excel** — formula, pivot table, grafik, dan analisis data dasar
- **Microsoft PowerPoint** — presentasi menarik dengan animasi dan template profesional
- **Google Workspace** — alternatif cloud-based (Docs, Sheets, Slides)
- **Produktivitas Digital** — tips dan trik efisiensi kerja

Sangat cocok untuk fresh graduate, ibu rumah tangga, dan siapa saja yang ingin meningkatkan kemampuan komputer.`,
      thumbnail:
        "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=800&auto=format&fit=crop",
      price: 1000000,
      originalPrice: 1500000,
      level: CourseLevel.BEGINNER,
      status: CourseStatus.PUBLISHED,
      isFeatured: false,
      totalDuration: 600, // 10 hours
      tags: ["Microsoft Office", "Excel", "Word", "PowerPoint", "Komputer Dasar"],
      mentorId: mentor1Id,
    },
  });

  console.log(`    Created 4 courses`);
  return { course1, course2, course3, course4 };
}

// ---------------------------------------------------------------------------
// Lesson Seeds
// ---------------------------------------------------------------------------

async function seedLessons(courses: {
  course1: { id: string };
  course2: { id: string };
  course3: { id: string };
  course4: { id: string };
}) {
  console.log("  Seeding lessons...");

  // Course 1 Lessons — AI & Web Development Bootcamp (12 lessons)
  const course1Lessons = [
    {
      order: 1,
      title: "Pengenalan & Setup Environment",
      slug: "pengenalan-setup-environment",
      type: LessonType.VIDEO,
      isFree: true,
      duration: 20,
      content:
        "Selamat datang di AI & Web Development Bootcamp! Pada pelajaran ini kita akan mempersiapkan semua tools yang dibutuhkan: Node.js, VSCode, Git, dan PostgreSQL.",
      videoUrl: "https://example.com/videos/lesson-1-setup",
    },
    {
      order: 2,
      title: "TypeScript Fundamentals untuk Web Dev",
      slug: "typescript-fundamentals",
      type: LessonType.VIDEO,
      isFree: true,
      duration: 45,
      content:
        "Deep dive ke TypeScript: types, interfaces, generics, utility types, dan best practices dalam konteks Next.js development.",
      videoUrl: "https://example.com/videos/lesson-2-typescript",
    },
    {
      order: 3,
      title: "Next.js 15 App Router Architecture",
      slug: "nextjs-app-router",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 60,
      content:
        "Memahami arsitektur App Router Next.js 15: Server Components, Client Components, layouts, pages, dan loading states.",
      videoUrl: "https://example.com/videos/lesson-3-nextjs",
    },
    {
      order: 4,
      title: "Database Design dengan Prisma & PostgreSQL",
      slug: "database-prisma-postgresql",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 55,
      content:
        "Merancang skema database yang efisien dengan Prisma ORM, relasi antar model, migration, dan best practices.",
      videoUrl: "https://example.com/videos/lesson-4-prisma",
    },
    {
      order: 5,
      title: "Autentikasi dengan NextAuth v5",
      slug: "autentikasi-nextauth",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 50,
      content:
        "Implementasi sistem autentikasi production-ready: credentials, OAuth (Google), JWT callbacks, dan session management.",
      videoUrl: "https://example.com/videos/lesson-5-nextauth",
    },
    {
      order: 6,
      title: "Server Actions & Form Handling",
      slug: "server-actions-forms",
      type: LessonType.ARTICLE,
      isFree: false,
      duration: 35,
      content: `# Server Actions di Next.js 15

Server Actions adalah fungsi asinkronus yang dieksekusi di server, memungkinkan mutasi data langsung dari komponen React tanpa API route terpisah.

## Keunggulan Server Actions

1. **Keamanan** — kode sensitif tetap di server
2. **Simplicity** — tidak perlu API route terpisah
3. **Progressive Enhancement** — bekerja tanpa JavaScript

## Contoh Implementasi

\`\`\`typescript
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createCourse(formData: FormData) {
  const title = formData.get("title") as string;

  const course = await prisma.course.create({
    data: { title, slug: slugify(title) }
  });

  revalidatePath("/mentor/courses");
  return { success: true, course };
}
\`\`\``,
    },
    {
      order: 7,
      title: "UI Components dengan Tailwind CSS",
      slug: "ui-components-tailwind",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 40,
      content:
        "Membangun komponen UI reusable dengan Tailwind CSS: buttons, cards, modals, forms, dan responsive layouts.",
      videoUrl: "https://example.com/videos/lesson-7-tailwind",
    },
    {
      order: 8,
      title: "Payment Integration dengan Midtrans",
      slug: "payment-midtrans",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 65,
      content:
        "Integrasi Midtrans Snap untuk payment gateway Indonesia: membuat transaksi, webhook handling, dan status management.",
      videoUrl: "https://example.com/videos/lesson-8-midtrans",
    },
    {
      order: 9,
      title: "AI Integration dengan Vercel AI SDK",
      slug: "ai-vercel-sdk",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 70,
      content:
        "Mengintegrasikan Claude dan GPT-4 ke dalam aplikasi web: streaming responses, AI tutor, dan quiz generator.",
      videoUrl: "https://example.com/videos/lesson-9-ai-sdk",
    },
    {
      order: 10,
      title: "State Management dengan Zustand",
      slug: "state-management-zustand",
      type: LessonType.ARTICLE,
      isFree: false,
      duration: 30,
      content: `# State Management Modern dengan Zustand

Zustand adalah solusi state management yang ringan dan fleksibel untuk React, jauh lebih sederhana dibanding Redux.

## Keunggulan Zustand

- Bundle size sangat kecil (~1KB)
- API yang simpel dan intuitif
- Tidak memerlukan provider wrapper
- TypeScript support yang baik
- Mendukung middleware (persist, devtools)

## Implementasi Cart Store

\`\`\`typescript
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface CartStore {
  items: Course[];
  addCourse: (course: Course) => void;
  removeCourse: (courseId: string) => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addCourse: (course) => {
        const exists = get().items.find(i => i.id === course.id);
        if (!exists) set((state) => ({ items: [...state.items, course] }));
      },
      removeCourse: (courseId) =>
        set((state) => ({ items: state.items.filter(i => i.id !== courseId) })),
    }),
    { name: "cart-storage", storage: createJSONStorage(() => sessionStorage) }
  )
);
\`\`\``,
    },
    {
      order: 11,
      title: "Testing & Quality Assurance",
      slug: "testing-qa",
      type: LessonType.ARTICLE,
      isFree: false,
      duration: 40,
      content: `# Testing Strategi untuk Next.js Applications

Quality assurance adalah bagian krusial dari development profesional. Kita akan membahas strategi testing yang pragmatis.

## Jenis Testing

### 1. Unit Testing
Menguji fungsi individual secara isolasi menggunakan Vitest atau Jest.

### 2. Integration Testing
Menguji interaksi antar komponen dan API routes.

### 3. E2E Testing
Menggunakan Playwright untuk menguji alur pengguna secara end-to-end.

## Tools yang Digunakan

- **Vitest** — unit & integration testing
- **React Testing Library** — komponen testing
- **Playwright** — E2E testing
- **MSW** — API mocking

## Contoh Unit Test

\`\`\`typescript
import { describe, it, expect } from "vitest";
import { formatRupiah, calculateProgress } from "@/lib/utils";

describe("formatRupiah", () => {
  it("formats numbers as IDR currency", () => {
    expect(formatRupiah(3000000)).toBe("Rp 3.000.000");
  });
});

describe("calculateProgress", () => {
  it("returns 0 when total is 0", () => {
    expect(calculateProgress(0, 0)).toBe(0);
  });
  it("calculates percentage correctly", () => {
    expect(calculateProgress(3, 10)).toBe(30);
  });
});
\`\`\``,
    },
    {
      order: 12,
      title: "Deployment ke Vercel & Monitoring",
      slug: "deployment-vercel",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 45,
      content:
        "Deploy aplikasi ke production dengan Vercel: environment variables, custom domain, monitoring dengan Sentry, dan performance optimization.",
      videoUrl: "https://example.com/videos/lesson-12-deployment",
    },
  ];

  // Course 2 Lessons — Python & Data Science (8 lessons)
  const course2Lessons = [
    {
      order: 1,
      title: "Python Setup & Jupyter Notebook",
      slug: "python-setup-jupyter",
      type: LessonType.VIDEO,
      isFree: true,
      duration: 25,
      content:
        "Instalasi Python, Anaconda, dan setup Jupyter Notebook untuk lingkungan data science yang optimal.",
      videoUrl: "https://example.com/videos/ds-1-setup",
    },
    {
      order: 2,
      title: "Python Fundamentals untuk Data Science",
      slug: "python-fundamentals-ds",
      type: LessonType.VIDEO,
      isFree: true,
      duration: 60,
      content:
        "Review Python dasar dalam konteks data science: list comprehension, dictionary, functions, dan OOP.",
      videoUrl: "https://example.com/videos/ds-2-python",
    },
    {
      order: 3,
      title: "NumPy untuk Komputasi Numerik",
      slug: "numpy-komputasi",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 50,
      content:
        "Menguasai NumPy: array operations, broadcasting, indexing, dan operasi matematika untuk data science.",
      videoUrl: "https://example.com/videos/ds-3-numpy",
    },
    {
      order: 4,
      title: "Pandas untuk Analisis Data",
      slug: "pandas-analisis",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 75,
      content:
        "DataFrame, Series, data cleaning, groupby, merge, dan semua operasi Pandas yang dibutuhkan data analyst.",
      videoUrl: "https://example.com/videos/ds-4-pandas",
    },
    {
      order: 5,
      title: "Visualisasi Data dengan Matplotlib & Seaborn",
      slug: "visualisasi-matplotlib-seaborn",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 55,
      content:
        "Membuat chart dan grafik yang informatif: line plot, bar chart, heatmap, scatter plot, dan dashboard sederhana.",
      videoUrl: "https://example.com/videos/ds-5-viz",
    },
    {
      order: 6,
      title: "Machine Learning dengan Scikit-learn",
      slug: "machine-learning-sklearn",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 90,
      content:
        "Konsep ML dan implementasi: regresi linier, klasifikasi, clustering, train-test split, dan evaluasi model.",
      videoUrl: "https://example.com/videos/ds-6-sklearn",
    },
    {
      order: 7,
      title: "Proyek: Analisis Data E-commerce",
      slug: "proyek-analisis-ecommerce",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 80,
      content:
        "End-to-end project: analisis dataset e-commerce nyata, menemukan insight bisnis, dan presentasi temuan.",
      videoUrl: "https://example.com/videos/ds-7-project",
    },
    {
      order: 8,
      title: "Quiz: Python & Data Science",
      slug: "quiz-python-ds",
      type: LessonType.QUIZ,
      isFree: false,
      duration: 20,
      content: `{"questions": [
        {"q": "Apa fungsi dari metode groupby() di Pandas?", "options": ["Mengelompokkan data berdasarkan kolom tertentu", "Mengurutkan DataFrame", "Menghapus duplikat", "Menggabungkan dua DataFrame"], "correct": 0},
        {"q": "Apa perbedaan antara supervised dan unsupervised learning?", "options": ["Tidak ada perbedaan", "Supervised menggunakan label, unsupervised tidak", "Unsupervised lebih akurat", "Supervised tidak memerlukan data"], "correct": 1}
      ]}`,
    },
  ];

  // Course 3 Lessons — WordPress & Digital Marketing (8 lessons)
  const course3Lessons = [
    {
      order: 1,
      title: "Pengenalan Digital Marketing & WordPress",
      slug: "intro-digital-marketing",
      type: LessonType.VIDEO,
      isFree: true,
      duration: 20,
      content:
        "Overview ekosistem digital marketing dan mengapa WordPress adalah platform terbaik untuk bisnis online.",
      videoUrl: "https://example.com/videos/wp-1-intro",
    },
    {
      order: 2,
      title: "Setup WordPress Hosting & Domain",
      slug: "setup-hosting-domain",
      type: LessonType.VIDEO,
      isFree: true,
      duration: 35,
      content:
        "Memilih hosting yang tepat, mendaftarkan domain, dan instalasi WordPress dalam 10 menit.",
      videoUrl: "https://example.com/videos/wp-2-setup",
    },
    {
      order: 3,
      title: "Desain Website dengan Elementor",
      slug: "desain-elementor",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 60,
      content:
        "Membangun halaman landing page yang menarik menggunakan Elementor page builder tanpa coding.",
      videoUrl: "https://example.com/videos/wp-3-elementor",
    },
    {
      order: 4,
      title: "SEO On-Page & Technical SEO",
      slug: "seo-onpage-technical",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 50,
      content:
        "Strategi SEO: keyword research, optimasi konten, meta tags, schema markup, dan Yoast SEO.",
      videoUrl: "https://example.com/videos/wp-4-seo",
    },
    {
      order: 5,
      title: "Google Analytics & Search Console",
      slug: "google-analytics-console",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 45,
      content:
        "Setup GA4 dan Google Search Console, memahami metrics penting, dan membuat laporan yang actionable.",
      videoUrl: "https://example.com/videos/wp-5-analytics",
    },
    {
      order: 6,
      title: "Social Media Marketing Strategy",
      slug: "social-media-strategy",
      type: LessonType.ARTICLE,
      isFree: false,
      duration: 30,
      content: `# Strategi Social Media Marketing yang Efektif

Social media bukan hanya tentang posting konten — ini tentang membangun komunitas dan mengkonversi follower menjadi pelanggan.

## Platform Pilihan di Indonesia

### Instagram
- Stories dan Reels untuk engagement tinggi
- Kolaborasi dengan micro-influencer
- Shopping feature untuk e-commerce

### TikTok
- Algoritma yang memudahkan konten viral
- Durasi video optimal: 15-60 detik
- Trending sounds dan challenges

### Facebook
- Facebook Ads dengan targeting yang presisi
- Facebook Groups untuk komunitas
- Live streaming untuk product launch

## Kalender Konten

Buat jadwal posting yang konsisten:
- **Daily**: Stories dan interaksi
- **3x seminggu**: Feed post
- **Weekly**: Live atau Reels

## Metrik yang Penting

1. Reach & Impressions
2. Engagement Rate
3. Conversion Rate
4. Cost per Click (jika berbayar)`,
    },
    {
      order: 7,
      title: "Google Ads untuk Bisnis Lokal",
      slug: "google-ads-bisnis-lokal",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 55,
      content:
        "Membuat kampanye Google Ads yang profitable: keyword research, bid strategy, ad copywriting, dan optimasi ROI.",
      videoUrl: "https://example.com/videos/wp-7-ads",
    },
    {
      order: 8,
      title: "Email Marketing dengan Mailchimp",
      slug: "email-marketing-mailchimp",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 40,
      content:
        "Membangun mailing list, membuat newsletter yang engaging, automation sequences, dan mengukur email performance.",
      videoUrl: "https://example.com/videos/wp-8-email",
    },
  ];

  // Course 4 Lessons — Basic Komputer & Office (8 lessons)
  const course4Lessons = [
    {
      order: 1,
      title: "Pengenalan Komputer & Sistem Operasi",
      slug: "intro-komputer-os",
      type: LessonType.VIDEO,
      isFree: true,
      duration: 25,
      content:
        "Dasar-dasar komputer: hardware, software, sistem operasi Windows 11, file management, dan tips keamanan digital.",
      videoUrl: "https://example.com/videos/office-1-intro",
    },
    {
      order: 2,
      title: "Microsoft Word Essentials",
      slug: "microsoft-word-essentials",
      type: LessonType.VIDEO,
      isFree: true,
      duration: 45,
      content:
        "Membuat dokumen profesional: formatting, styles, table of contents, mail merge, dan tips produktivitas Word.",
      videoUrl: "https://example.com/videos/office-2-word",
    },
    {
      order: 3,
      title: "Microsoft Excel - Formula & Fungsi",
      slug: "excel-formula-fungsi",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 60,
      content:
        "Formula Excel yang wajib dikuasai: SUM, VLOOKUP, IF, INDEX-MATCH, SUMIF, COUNTIF, dan fungsi teks.",
      videoUrl: "https://example.com/videos/office-3-excel-formula",
    },
    {
      order: 4,
      title: "Microsoft Excel - Pivot Table & Charts",
      slug: "excel-pivot-charts",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 55,
      content:
        "Menganalisis data besar dengan Pivot Table, membuat grafik yang informatif, dan dashboard laporan Excel.",
      videoUrl: "https://example.com/videos/office-4-pivot",
    },
    {
      order: 5,
      title: "Microsoft PowerPoint - Presentasi Profesional",
      slug: "powerpoint-presentasi",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 50,
      content:
        "Desain slide yang menarik: template, animasi, transisi, slide master, dan tips public speaking.",
      videoUrl: "https://example.com/videos/office-5-ppt",
    },
    {
      order: 6,
      title: "Google Workspace - Docs, Sheets, Slides",
      slug: "google-workspace",
      type: LessonType.VIDEO,
      isFree: false,
      duration: 40,
      content:
        "Alternatif gratis Microsoft Office: Google Docs, Sheets, Slides, dan kolaborasi real-time di cloud.",
      videoUrl: "https://example.com/videos/office-6-google",
    },
    {
      order: 7,
      title: "Tips Produktivitas & Keyboard Shortcuts",
      slug: "tips-produktivitas",
      type: LessonType.ARTICLE,
      isFree: false,
      duration: 20,
      content: `# 50 Keyboard Shortcut yang Wajib Dikuasai

Menguasai keyboard shortcut dapat meningkatkan produktivitas hingga 40%.

## Windows Shortcuts

| Shortcut | Fungsi |
|----------|--------|
| Ctrl + C | Copy |
| Ctrl + V | Paste |
| Ctrl + Z | Undo |
| Ctrl + Y | Redo |
| Win + D | Show Desktop |
| Alt + Tab | Switch Window |
| Win + L | Lock Screen |

## Microsoft Word Shortcuts

| Shortcut | Fungsi |
|----------|--------|
| Ctrl + B | Bold |
| Ctrl + I | Italic |
| Ctrl + H | Find & Replace |
| Ctrl + Enter | Page Break |

## Microsoft Excel Shortcuts

| Shortcut | Fungsi |
|----------|--------|
| Ctrl + Shift + L | Filter |
| Ctrl + T | Create Table |
| Alt + = | AutoSum |
| F4 | Absolute Reference |
| Ctrl + ; | Insert Current Date |`,
    },
    {
      order: 8,
      title: "Quiz: Komputer & Microsoft Office",
      slug: "quiz-komputer-office",
      type: LessonType.QUIZ,
      isFree: false,
      duration: 15,
      content: `{"questions": [
        {"q": "Formula Excel untuk mencari nilai berdasarkan kolom referensi adalah?", "options": ["SUM", "VLOOKUP", "COUNTIF", "IF"], "correct": 1},
        {"q": "Shortcut keyboard untuk Undo di Windows adalah?", "options": ["Ctrl+Z", "Ctrl+Y", "Ctrl+U", "Alt+Z"], "correct": 0},
        {"q": "Fitur di Excel untuk meringkas data besar disebut?", "options": ["Chart", "Formula", "Pivot Table", "Filter"], "correct": 2}
      ]}`,
    },
  ];

  // Insert all lessons
  const allLessonsData = [
    { courseId: courses.course1.id, lessons: course1Lessons },
    { courseId: courses.course2.id, lessons: course2Lessons },
    { courseId: courses.course3.id, lessons: course3Lessons },
    { courseId: courses.course4.id, lessons: course4Lessons },
  ];

  const createdLessons: Record<string, { id: string; courseId: string }[]> = {};

  for (const { courseId, lessons } of allLessonsData) {
    const created = [];
    for (const lesson of lessons) {
      const createdLesson = await prisma.lesson.upsert({
        where: { courseId_slug: { courseId, slug: lesson.slug } },
        update: {},
        create: { courseId, ...lesson },
      });
      created.push(createdLesson);
    }
    createdLessons[courseId] = created;
  }

  console.log(`    Created lessons for all 4 courses`);
  return createdLessons;
}

// ---------------------------------------------------------------------------
// Enrollment Seeds
// ---------------------------------------------------------------------------

async function seedEnrollments(
  students: { id: string }[],
  courses: {
    course1: { id: string };
    course2: { id: string };
    course3: { id: string };
    course4: { id: string };
  }
) {
  console.log("  Seeding enrollments...");

  const [s1, s2, s3, s4, s5] = students as [
    { id: string },
    { id: string },
    { id: string },
    { id: string },
    { id: string },
  ];

  const enrollmentData = [
    // student1: enrolled in course1 (AI Bootcamp) and course4 (Basic Komputer)
    { userId: s1.id, courseId: courses.course1.id },
    { userId: s1.id, courseId: courses.course4.id },
    // student2: enrolled in course2 (Python DS) and course3 (WordPress)
    { userId: s2.id, courseId: courses.course2.id },
    { userId: s2.id, courseId: courses.course3.id },
    // student3: enrolled in all courses
    { userId: s3.id, courseId: courses.course1.id },
    { userId: s3.id, courseId: courses.course2.id },
    { userId: s3.id, courseId: courses.course3.id },
    { userId: s3.id, courseId: courses.course4.id },
    // student4: enrolled in course1 only
    { userId: s4.id, courseId: courses.course1.id },
    // student5: enrolled in course2 and course4
    { userId: s5.id, courseId: courses.course2.id },
    { userId: s5.id, courseId: courses.course4.id },
  ];

  const createdEnrollments = [];
  for (const data of enrollmentData) {
    const enrollment = await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: data.userId, courseId: data.courseId } },
      update: {},
      create: data,
    });
    createdEnrollments.push(enrollment);
  }

  console.log(`    Created ${createdEnrollments.length} enrollments`);
  return createdEnrollments;
}

// ---------------------------------------------------------------------------
// Lesson Progress Seeds
// ---------------------------------------------------------------------------

async function seedLessonProgress(
  students: { id: string }[],
  lessonsByCourse: Record<string, { id: string; courseId: string }[]>
) {
  console.log("  Seeding lesson progress...");

  const [s1, s2, s3] = students as [{ id: string }, { id: string }, { id: string }];
  let progressCount = 0;

  // student1: completed first 4 lessons of course1
  const course1Lessons = Object.values(lessonsByCourse).flat().filter((l) => {
    return Object.values(lessonsByCourse)[0]?.some((cl) => cl.id === l.id);
  });

  // We'll iterate by courseId keys
  const courseIds = Object.keys(lessonsByCourse);

  if (courseIds[0]) {
    const c1Lessons = lessonsByCourse[courseIds[0]] ?? [];
    for (let i = 0; i < Math.min(4, c1Lessons.length); i++) {
      const lesson = c1Lessons[i];
      if (!lesson) continue;
      await prisma.lessonProgress.upsert({
        where: { userId_lessonId: { userId: s1.id, lessonId: lesson.id } },
        update: {},
        create: {
          userId: s1.id,
          lessonId: lesson.id,
          courseId: lesson.courseId,
          isCompleted: true,
          completedAt: new Date(Date.now() - (4 - i) * 24 * 60 * 60 * 1000),
          watchedSeconds: 1200 + i * 300,
        },
      });
      progressCount++;
    }
  }

  // student2: completed first 3 lessons of course2
  if (courseIds[1]) {
    const c2Lessons = lessonsByCourse[courseIds[1]] ?? [];
    for (let i = 0; i < Math.min(3, c2Lessons.length); i++) {
      const lesson = c2Lessons[i];
      if (!lesson) continue;
      await prisma.lessonProgress.upsert({
        where: { userId_lessonId: { userId: s2.id, lessonId: lesson.id } },
        update: {},
        create: {
          userId: s2.id,
          lessonId: lesson.id,
          courseId: lesson.courseId,
          isCompleted: true,
          completedAt: new Date(Date.now() - (3 - i) * 24 * 60 * 60 * 1000),
          watchedSeconds: 900 + i * 200,
        },
      });
      progressCount++;
    }
  }

  // student3: completed all lessons of course4 (Basic Komputer)
  if (courseIds[3]) {
    const c4Lessons = lessonsByCourse[courseIds[3]] ?? [];
    for (let i = 0; i < c4Lessons.length; i++) {
      const lesson = c4Lessons[i];
      if (!lesson) continue;
      await prisma.lessonProgress.upsert({
        where: { userId_lessonId: { userId: s3.id, lessonId: lesson.id } },
        update: {},
        create: {
          userId: s3.id,
          lessonId: lesson.id,
          courseId: lesson.courseId,
          isCompleted: true,
          completedAt: new Date(Date.now() - (c4Lessons.length - i) * 12 * 60 * 60 * 1000),
          watchedSeconds: 600 + i * 150,
        },
      });
      progressCount++;
    }
  }

  console.log(`    Created ${progressCount} lesson progress records`);
}

// ---------------------------------------------------------------------------
// Transaction Seeds
// ---------------------------------------------------------------------------

async function seedTransactions(
  students: { id: string; email: string }[],
  courses: {
    course1: { id: string };
    course2: { id: string };
    course3: { id: string };
    course4: { id: string };
  }
) {
  console.log("  Seeding transactions...");

  const [s1, s2, s3, s4, s5] = students as [
    { id: string; email: string },
    { id: string; email: string },
    { id: string; email: string },
    { id: string; email: string },
    { id: string; email: string },
  ];

  const transactionData = [
    {
      userId: s1.id,
      courseId: courses.course1.id,
      orderId: "AH-S1001-1700000001",
      amount: 3000000,
      status: "SUCCESS" as const,
      paymentType: "credit_card",
      paidAt: new Date("2024-10-15T10:30:00Z"),
    },
    {
      userId: s1.id,
      courseId: courses.course4.id,
      orderId: "AH-S1001-1700000002",
      amount: 1000000,
      status: "SUCCESS" as const,
      paymentType: "bank_transfer",
      paidAt: new Date("2024-11-01T14:00:00Z"),
    },
    {
      userId: s2.id,
      courseId: courses.course2.id,
      orderId: "AH-S2001-1700000003",
      amount: 2000000,
      status: "SUCCESS" as const,
      paymentType: "gopay",
      paidAt: new Date("2024-10-20T09:15:00Z"),
    },
    {
      userId: s2.id,
      courseId: courses.course3.id,
      orderId: "AH-S2001-1700000004",
      amount: 2000000,
      status: "SUCCESS" as const,
      paymentType: "shopeepay",
      paidAt: new Date("2024-11-05T16:45:00Z"),
    },
    {
      userId: s3.id,
      courseId: courses.course1.id,
      orderId: "AH-S3001-1700000005",
      amount: 3000000,
      status: "SUCCESS" as const,
      paymentType: "credit_card",
      paidAt: new Date("2024-09-10T11:00:00Z"),
    },
    {
      userId: s3.id,
      courseId: courses.course2.id,
      orderId: "AH-S3001-1700000006",
      amount: 2000000,
      status: "SUCCESS" as const,
      paymentType: "bank_transfer",
      paidAt: new Date("2024-09-15T13:30:00Z"),
    },
    {
      userId: s3.id,
      courseId: courses.course3.id,
      orderId: "AH-S3001-1700000007",
      amount: 2000000,
      status: "SUCCESS" as const,
      paymentType: "gopay",
      paidAt: new Date("2024-10-01T08:00:00Z"),
    },
    {
      userId: s3.id,
      courseId: courses.course4.id,
      orderId: "AH-S3001-1700000008",
      amount: 1000000,
      status: "SUCCESS" as const,
      paymentType: "qris",
      paidAt: new Date("2024-10-05T12:00:00Z"),
    },
    {
      userId: s4.id,
      courseId: courses.course1.id,
      orderId: "AH-S4001-1700000009",
      amount: 3000000,
      status: "PENDING" as const,
      paymentType: null,
      paidAt: null,
    },
    {
      userId: s5.id,
      courseId: courses.course2.id,
      orderId: "AH-S5001-1700000010",
      amount: 2000000,
      status: "SUCCESS" as const,
      paymentType: "bank_transfer",
      paidAt: new Date("2024-11-10T10:00:00Z"),
    },
    {
      userId: s5.id,
      courseId: courses.course4.id,
      orderId: "AH-S5001-1700000011",
      amount: 1000000,
      status: "PENDING" as const,
      paymentType: null,
      paidAt: null,
    },
  ];

  const createdTransactions = [];
  for (const data of transactionData) {
    const tx = await prisma.transaction.upsert({
      where: { orderId: data.orderId },
      update: {},
      create: data,
    });
    createdTransactions.push(tx);
  }

  console.log(`    Created ${createdTransactions.length} transactions`);
  return createdTransactions;
}

// ---------------------------------------------------------------------------
// Point Ledger Seeds
// ---------------------------------------------------------------------------

async function seedPoints(students: { id: string }[]) {
  console.log("  Seeding point ledger...");

  const [s1, s2, s3] = students as [{ id: string }, { id: string }, { id: string }];

  const pointData = [
    // student1 points
    {
      userId: s1.id,
      points: 50,
      type: "EARNED" as const,
      reason: "First enrollment bonus",
      referenceId: "course1-enrollment",
    },
    {
      userId: s1.id,
      points: 10,
      type: "EARNED" as const,
      reason: "Lesson completed: Pengenalan & Setup Environment",
      referenceId: "lesson-1",
    },
    {
      userId: s1.id,
      points: 10,
      type: "EARNED" as const,
      reason: "Lesson completed: TypeScript Fundamentals",
      referenceId: "lesson-2",
    },
    {
      userId: s1.id,
      points: 10,
      type: "EARNED" as const,
      reason: "Lesson completed: Next.js App Router",
      referenceId: "lesson-3",
    },
    {
      userId: s1.id,
      points: 10,
      type: "EARNED" as const,
      reason: "Lesson completed: Database Design",
      referenceId: "lesson-4",
    },
    // student2 points
    {
      userId: s2.id,
      points: 50,
      type: "EARNED" as const,
      reason: "First enrollment bonus",
      referenceId: "course2-enrollment",
    },
    {
      userId: s2.id,
      points: 20,
      type: "EARNED" as const,
      reason: "Profile completed",
      referenceId: "profile",
    },
    {
      userId: s2.id,
      points: 10,
      type: "EARNED" as const,
      reason: "Lesson completed: Python Setup & Jupyter",
      referenceId: "ds-lesson-1",
    },
    {
      userId: s2.id,
      points: 10,
      type: "EARNED" as const,
      reason: "Lesson completed: Python Fundamentals",
      referenceId: "ds-lesson-2",
    },
    {
      userId: s2.id,
      points: 10,
      type: "EARNED" as const,
      reason: "Lesson completed: NumPy",
      referenceId: "ds-lesson-3",
    },
    {
      userId: s2.id,
      points: 100,
      type: "REDEEMED" as const,
      reason: "Redeemed for 5% discount on course purchase",
      referenceId: "AH-S2001-1700000003",
    },
    // student3 points (completed Basic Komputer course)
    {
      userId: s3.id,
      points: 50,
      type: "EARNED" as const,
      reason: "First enrollment bonus",
      referenceId: "course4-enrollment",
    },
    {
      userId: s3.id,
      points: 20,
      type: "EARNED" as const,
      reason: "Profile completed",
      referenceId: "profile",
    },
    {
      userId: s3.id,
      points: 80,
      type: "EARNED" as const,
      reason: "8 lessons completed in Basic Komputer course",
      referenceId: "course4",
    },
    {
      userId: s3.id,
      points: 100,
      type: "EARNED" as const,
      reason: "Course completion bonus: Basic Komputer & Office",
      referenceId: "course4-completion",
    },
    {
      userId: s3.id,
      points: 200,
      type: "REDEEMED" as const,
      reason: "Redeemed for 10% discount on AI Bootcamp",
      referenceId: "AH-S3001-1700000005",
    },
  ];

  let count = 0;
  for (const data of pointData) {
    await prisma.pointLedger.create({ data });
    count++;
  }

  console.log(`    Created ${count} point ledger entries`);
}

// ---------------------------------------------------------------------------
// Main Seed Function
// ---------------------------------------------------------------------------

async function main() {
  console.log("Starting AcademyHub database seed...\n");

  console.log("[1/5] Creating users...");
  const { mentor1, mentor2, students } = await seedUsers();

  console.log("\n[2/5] Creating courses...");
  const courses = await seedCourses(mentor1.id, mentor2.id);

  console.log("\n[3/5] Creating lessons...");
  const lessonsByCourse = await seedLessons(courses);

  console.log("\n[4/5] Creating enrollments...");
  await seedEnrollments(students, courses);

  console.log("\n[4b/5] Creating lesson progress...");
  await seedLessonProgress(students, lessonsByCourse);

  console.log("\n[4c/5] Creating transactions...");
  await seedTransactions(students as { id: string; email: string }[], courses);

  console.log("\n[5/5] Creating point ledger entries...");
  await seedPoints(students);

  console.log("\n✅ Seed completed successfully!\n");
  console.log("Test Accounts:");
  console.log("─────────────────────────────────────────────────");
  console.log("Role     | Email                        | Password");
  console.log("─────────────────────────────────────────────────");
  console.log("Admin    | admin@academyhub.id           | Admin123!");
  console.log("Mentor   | mentor1@academyhub.id         | Mentor123!");
  console.log("Mentor   | mentor2@academyhub.id         | Mentor123!");
  console.log("Student  | student1@academyhub.id        | Student123!");
  console.log("Student  | student2@academyhub.id        | Student123!");
  console.log("Student  | student3@academyhub.id        | Student123!");
  console.log("Student  | student4@academyhub.id        | Student123!");
  console.log("Student  | student5@academyhub.id        | Student123!");
  console.log("─────────────────────────────────────────────────");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

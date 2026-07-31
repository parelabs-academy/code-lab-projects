"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ROUTES } from "@/constants/routes";
import toast from "react-hot-toast";

// ── Types ────────────────────────────────────────────────────────────────────

interface Lesson {
  id: string;
  slug: string;
  title: string;
  type: "VIDEO" | "ARTICLE" | "QUIZ";
  content: string;
  videoUrl: string | null;
  duration: number;
  isFree: boolean;
  order: number;
}

interface Course {
  id: string;
  slug: string;
  title: string;
  lessons: Lesson[];
}

interface LessonProgressMap {
  [lessonId: string]: boolean;
}

// ── AI Tutor Panel ───────────────────────────────────────────────────────────

function AiTutorPanel({
  courseId,
  onClose,
}: {
  courseId: string;
  onClose: () => void;
}) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: "user" as const, content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          courseId,
        }),
      });

      if (!res.body) throw new Error("No stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        // Parse Vercel AI SDK data stream format
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("0:")) {
            try {
              const text = JSON.parse(line.slice(2)) as string;
              assistantContent += text;
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  role: "assistant",
                  content: assistantContent,
                };
                return updated;
              });
            } catch {
              // ignore malformed chunks
            }
          }
        }
      }
    } catch {
      toast.error("Gagal menghubungi AI Tutor");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex h-[500px] w-[360px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between bg-blue-600 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">🤖</span>
          <div>
            <p className="text-sm font-semibold text-white">AI Tutor</p>
            <p className="text-xs text-blue-200">Tanya apapun tentang materi</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-blue-200 hover:text-white"
          aria-label="Tutup AI Tutor"
        >
          ✕
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="py-8 text-center text-sm text-slate-400">
            Tanya pertanyaan tentang materi pelajaran ini
          </div>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                msg.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-800"
              }`}
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {msg.content}
              </ReactMarkdown>
              {msg.content === "" && loading && (
                <span className="animate-pulse">●●●</span>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="border-t border-slate-200 p-3 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tanya sesuatu..."
          disabled={loading}
          className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-xl bg-blue-600 px-3 py-2 text-white disabled:opacity-60 hover:bg-blue-700"
        >
          ➤
        </button>
      </form>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────

export default function LearnPage() {
  const params = useParams();
  const router = useRouter();
  const courseSlug = params.courseSlug as string;
  const lessonSlug = params.lessonSlug as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<LessonProgressMap>({});
  const [marking, setMarking] = useState(false);
  const [showAiTutor, setShowAiTutor] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load course + check enrollment
  useEffect(() => {
    async function load() {
      try {
        // Fetch course by slug (includes all lessons + content)
        const detailRes = await fetch(`/api/courses/slug/${courseSlug}`);
        if (!detailRes.ok) { router.replace(ROUTES.COURSES); return; }
        const courseData = await detailRes.json() as Course;
        setCourse(courseData);

        // Find current lesson
        const lesson = courseData.lessons.find((l) => l.slug === lessonSlug);
        if (!lesson) {
          // Redirect to first lesson
          const first = courseData.lessons[0];
          if (first) {
            router.replace(ROUTES.STUDENT.LEARN(courseSlug, first.slug));
          }
          return;
        }
        setCurrentLesson(lesson);

        // Check enrollment
        const enrollRes = await fetch(`/api/enrollments/${courseData.id}`);
        const enrollData = await enrollRes.json() as { enrolled: boolean };
        if (!enrollData.enrolled && !lesson.isFree) {
          router.replace(`/courses/${courseSlug}`);
          return;
        }

        // Load progress
        const progressRes = await fetch(`/api/progress?courseId=${courseData.id}`);
        if (progressRes.ok) {
          const progressData = await progressRes.json() as { progress: LessonProgressMap };
          setProgress(progressData.progress ?? {});
        }
      } catch {
        router.replace(ROUTES.COURSES);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [courseSlug, lessonSlug, router]);

  const handleMarkComplete = useCallback(async () => {
    if (!course || !currentLesson) return;
    setMarking(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: currentLesson.id,
          courseId: course.id,
          isCompleted: true,
        }),
      });

      const data = await res.json() as {
        pointsAwarded: number;
        courseCompleted: boolean;
      };

      setProgress((prev) => ({ ...prev, [currentLesson.id]: true }));

      if (data.pointsAwarded > 0) {
        toast.success(`+${data.pointsAwarded} poin! 🌟`);
      }
      if (data.courseCompleted) {
        toast.success("Selamat! Kursus selesai! 🎓 Sertifikat diterbitkan.");
      }
    } catch {
      toast.error("Gagal menyimpan progress");
    } finally {
      setMarking(false);
    }
  }, [course, currentLesson]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <svg className="mx-auto h-8 w-8 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          <p className="mt-3 text-sm text-slate-500">Memuat pelajaran...</p>
        </div>
      </div>
    );
  }

  if (!course || !currentLesson) return null;

  const currentIndex = course.lessons.findIndex(
    (l) => l.id === currentLesson.id,
  );
  const prevLesson = currentIndex > 0 ? course.lessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < course.lessons.length - 1
      ? course.lessons[currentIndex + 1]
      : null;
  const isCompleted = progress[currentLesson.id] ?? false;

  return (
    <div className="flex min-h-screen bg-white">
      {/* ── Lesson Sidebar ─────────────────────────────────────────────────── */}
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:z-auto lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
          <Link href={ROUTES.HOME} className="text-sm font-bold text-blue-600">
            AcademyHub
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-slate-400 hover:text-slate-600 lg:hidden"
          >
            ✕
          </button>
        </div>

        {/* Course title */}
        <div className="border-b border-slate-200 px-4 py-3">
          <p className="text-xs text-slate-400">Kursus</p>
          <h2 className="text-sm font-semibold text-slate-900 line-clamp-2">
            {course.title}
          </h2>
        </div>

        {/* Lesson list */}
        <nav className="flex-1 overflow-y-auto py-3">
          {course.lessons.map((lesson, idx) => {
            const done = progress[lesson.id];
            const isCurrent = lesson.id === currentLesson.id;

            return (
              <Link
                key={lesson.id}
                href={ROUTES.STUDENT.LEARN(course.slug, lesson.slug)}
                className={`flex items-start gap-3 px-4 py-3 text-sm transition ${
                  isCurrent
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {/* Completion indicator */}
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs ${
                    done
                      ? "bg-green-500 text-white"
                      : isCurrent
                        ? "border-2 border-blue-600 text-blue-600"
                        : "border border-slate-300 text-slate-400"
                  }`}
                >
                  {done ? "✓" : idx + 1}
                </span>
                <span className="flex-1 leading-snug">{lesson.title}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* ── Main content ───────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-slate-500 hover:text-slate-800 lg:hidden"
            aria-label="Buka menu pelajaran"
          >
            ☰
          </button>
          <h1 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
            {currentLesson.title}
          </h1>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-400 sm:block">
              {currentIndex + 1} / {course.lessons.length}
            </span>
          </div>
        </header>

        {/* Lesson content */}
        <main className="flex-1 overflow-y-auto p-6 sm:p-8">
          <div className="mx-auto max-w-3xl">
            {/* Video */}
            {currentLesson.type === "VIDEO" && currentLesson.videoUrl && (
              <div className="mb-8 overflow-hidden rounded-2xl bg-black aspect-video">
                <iframe
                  src={currentLesson.videoUrl}
                  className="h-full w-full"
                  allowFullScreen
                  title={currentLesson.title}
                />
              </div>
            )}

            {/* Article content */}
            {currentLesson.content && (
              <div className="prose-lesson">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {currentLesson.content}
                </ReactMarkdown>
              </div>
            )}

            {/* Empty state */}
            {!currentLesson.videoUrl && !currentLesson.content && (
              <div className="flex flex-col items-center py-16 text-slate-400">
                <span className="text-5xl">📄</span>
                <p className="mt-4 text-sm">Konten pelajaran belum tersedia</p>
              </div>
            )}
          </div>
        </main>

        {/* Bottom navigation */}
        <div className="sticky bottom-0 border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
            {/* Prev */}
            <div>
              {prevLesson ? (
                <Link
                  href={ROUTES.STUDENT.LEARN(course.slug, prevLesson.slug)}
                  className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:border-blue-400 hover:text-blue-600"
                >
                  ← Sebelumnya
                </Link>
              ) : (
                <div />
              )}
            </div>

            {/* Mark complete */}
            <button
              onClick={handleMarkComplete}
              disabled={isCompleted || marking}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
                isCompleted
                  ? "bg-green-100 text-green-700 cursor-default"
                  : "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-70"
              }`}
            >
              {isCompleted ? (
                <>✓ Selesai</>
              ) : marking ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Menyimpan...
                </>
              ) : (
                "Tandai Selesai"
              )}
            </button>

            {/* Next */}
            <div>
              {nextLesson ? (
                <Link
                  href={ROUTES.STUDENT.LEARN(course.slug, nextLesson.slug)}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Selanjutnya →
                </Link>
              ) : (
                <Link
                  href={ROUTES.STUDENT.MY_COURSES}
                  className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
                >
                  Selesai 🎓
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── AI Tutor floating button ────────────────────────────────────────── */}
      {!showAiTutor && (
        <button
          onClick={() => setShowAiTutor(true)}
          className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 shadow-lg transition hover:scale-105 hover:bg-blue-700"
          aria-label="Buka AI Tutor"
        >
          🤖
        </button>
      )}

      {showAiTutor && (
        <AiTutorPanel
          courseId={course.id}
          onClose={() => setShowAiTutor(false)}
        />
      )}
    </div>
  );
}

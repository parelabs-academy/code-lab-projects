"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookOpen, Video, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { VideoPlayer } from "./VideoPlayer";
import type { Lesson } from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LessonContentProps {
  lesson: Lesson;
  onStartQuiz?: () => void;
  className?: string;
}

// ─── Type Icon Map ────────────────────────────────────────────────────────────

const TYPE_ICON = {
  ARTICLE: BookOpen,
  VIDEO: Video,
  QUIZ: HelpCircle,
} as const;

const TYPE_LABEL = {
  ARTICLE: "Artikel",
  VIDEO: "Video",
  QUIZ: "Kuis",
} as const;

// ─── Component ────────────────────────────────────────────────────────────────

export function LessonContent({
  lesson,
  onStartQuiz,
  className,
}: LessonContentProps) {
  const Icon = TYPE_ICON[lesson.type];

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* Lesson meta header */}
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
          <Icon className="h-5 w-5 text-blue-600" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              {TYPE_LABEL[lesson.type]}
            </span>
            <span className="text-xs text-gray-400">{lesson.duration} menit</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 leading-tight">
            {lesson.title}
          </h1>
        </div>
      </div>

      {/* Content by type */}
      {lesson.type === "VIDEO" && (
        <div className="flex flex-col gap-4">
          <VideoPlayer
            videoUrl={lesson.videoUrl}
            title={lesson.title}
          />
          {/* Description/transcript */}
          {lesson.content && (
            <div className="prose-lesson">
              <h2 className="text-base font-semibold text-gray-900 mb-3">
                Deskripsi
              </h2>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {lesson.content}
              </ReactMarkdown>
            </div>
          )}
        </div>
      )}

      {lesson.type === "ARTICLE" && lesson.content && (
        <article
          className="prose-lesson"
          aria-label={`Artikel: ${lesson.title}`}
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {lesson.content}
          </ReactMarkdown>
        </article>
      )}

      {lesson.type === "QUIZ" && (
        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-8 text-center flex flex-col items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center">
            <HelpCircle
              className="h-8 w-8 text-blue-600"
              aria-hidden="true"
            />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">
              Kuis Pelajaran
            </h2>
            <p className="text-sm text-gray-600 max-w-sm mx-auto leading-relaxed">
              Uji pemahamanmu dengan kuis ini. Kamu perlu menjawab minimal 60%
              soal dengan benar untuk mendapatkan poin.
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            onClick={onStartQuiz}
            leftIcon={<HelpCircle className="h-5 w-5" />}
          >
            Mulai Kuis
          </Button>
          <p className="text-xs text-gray-400">
            Kamu bisa mengulang kuis kapan saja
          </p>
        </div>
      )}
    </div>
  );
}

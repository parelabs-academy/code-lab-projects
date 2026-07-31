"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LessonNavigationProps {
  prevLesson?: { id: string; title: string } | null;
  nextLesson?: { id: string; title: string } | null;
  isCompleted: boolean;
  isMarkingComplete: boolean;
  onMarkComplete: () => void;
  onNavigate: (_lessonId: string) => void;
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function LessonNavigation({
  prevLesson,
  nextLesson,
  isCompleted,
  isMarkingComplete,
  onMarkComplete,
  onNavigate,
  className,
}: LessonNavigationProps) {
  return (
    <nav
      aria-label="Navigasi pelajaran"
      className={cn(
        "flex flex-col sm:flex-row items-stretch sm:items-center gap-3",
        "pt-6 border-t border-gray-200",
        className,
      )}
    >
      {/* Previous lesson */}
      <div className="flex-1">
        {prevLesson ? (
          <button
            onClick={() => onNavigate(prevLesson.id)}
            className={cn(
              "w-full flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-3",
              "text-left hover:bg-gray-50 hover:border-gray-300 transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
            )}
            aria-label={`Pelajaran sebelumnya: ${prevLesson.title}`}
          >
            <ChevronLeft
              className="h-5 w-5 text-gray-400 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs text-gray-400">Sebelumnya</p>
              <p className="text-sm font-medium text-gray-700 truncate">
                {prevLesson.title}
              </p>
            </div>
          </button>
        ) : (
          <div />
        )}
      </div>

      {/* Mark complete button */}
      <div className="flex justify-center">
        <Button
          variant={isCompleted ? "secondary" : "primary"}
          size="md"
          onClick={onMarkComplete}
          isLoading={isMarkingComplete}
          disabled={isCompleted || isMarkingComplete}
          leftIcon={
            isCompleted ? (
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            ) : undefined
          }
          className={cn(
            "min-w-40",
            isCompleted &&
              "bg-green-50 text-green-700 border border-green-200 hover:bg-green-50",
          )}
          aria-label={
            isCompleted ? "Pelajaran sudah diselesaikan" : "Tandai pelajaran selesai"
          }
        >
          {isCompleted ? "Sudah Selesai" : "Tandai Selesai"}
        </Button>
      </div>

      {/* Next lesson */}
      <div className="flex-1 flex justify-end">
        {nextLesson ? (
          <button
            onClick={() => onNavigate(nextLesson.id)}
            className={cn(
              "w-full flex items-center justify-end gap-2 rounded-xl border border-gray-200 bg-white p-3",
              "text-right hover:bg-gray-50 hover:border-gray-300 transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
            )}
            aria-label={`Pelajaran berikutnya: ${nextLesson.title}`}
          >
            <div className="min-w-0">
              <p className="text-xs text-gray-400">Berikutnya</p>
              <p className="text-sm font-medium text-gray-700 truncate">
                {nextLesson.title}
              </p>
            </div>
            <ChevronRight
              className="h-5 w-5 text-gray-400 shrink-0"
              aria-hidden="true"
            />
          </button>
        ) : (
          <div />
        )}
      </div>
    </nav>
  );
}

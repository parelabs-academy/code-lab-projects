"use client";

import * as React from "react";
import { CheckCircle2, Circle, Lock, Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/Progress";
import type { Lesson } from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LessonSidebarProps {
  courseTitle: string;
  lessons: Lesson[];
  currentLessonId: string;
  completedLessonIds: string[];
  isEnrolled: boolean;
  onLessonSelect: (_lessonId: string) => void;
  isOpen?: boolean; // mobile
  onClose?: () => void; // mobile
}

// ─── Component ────────────────────────────────────────────────────────────────

export function LessonSidebar({
  courseTitle,
  lessons,
  currentLessonId,
  completedLessonIds,
  isEnrolled,
  onLessonSelect,
  isOpen = false,
  onClose,
}: LessonSidebarProps) {
  const completedCount = completedLessonIds.length;
  const totalCount = lessons.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Sort by order field
  const sortedLessons = [...lessons].sort((a, b) => a.order - b.order);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        aria-label="Daftar pelajaran"
        className={cn(
          // Base
          "fixed top-0 left-0 z-40 h-screen w-72 bg-white border-r border-gray-200",
          "flex flex-col transition-transform duration-300 ease-in-out",
          // Mobile: slide in from left
          "lg:static lg:translate-x-0 lg:h-full",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 p-4 border-b border-gray-100">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-500 mb-1">Kursus</p>
            <h2 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">
              {courseTitle}
            </h2>
          </div>
          {/* Mobile close button */}
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded-lg text-gray-400 hover:bg-gray-100 shrink-0"
            aria-label="Tutup daftar pelajaran"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Progress */}
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500">
              {completedCount} dari {totalCount} pelajaran
            </span>
            <span className="text-xs font-semibold text-blue-600">
              {progressPercent}%
            </span>
          </div>
          <Progress value={progressPercent} size="sm" />
        </div>

        {/* Lesson list */}
        <nav
          className="flex-1 overflow-y-auto py-2 scrollbar-thin"
          aria-label="Daftar pelajaran kursus"
        >
          <ol>
            {sortedLessons.map((lesson, index) => {
              const isCompleted = completedLessonIds.includes(lesson.id);
              const isCurrent = lesson.id === currentLessonId;
              const isLocked = !isEnrolled && !lesson.isFree;

              return (
                <li key={lesson.id}>
                  <button
                    onClick={() => {
                      if (!isLocked) {
                        onLessonSelect(lesson.id);
                        onClose?.();
                      }
                    }}
                    disabled={isLocked}
                    aria-current={isCurrent ? "true" : undefined}
                    aria-label={`${isCompleted ? "Selesai: " : ""}${lesson.title}${isLocked ? " (terkunci)" : ""}`}
                    className={cn(
                      "w-full flex items-start gap-3 px-4 py-3 text-left",
                      "transition-colors duration-150",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500",
                      isCurrent && "bg-blue-50",
                      !isCurrent &&
                        !isLocked &&
                        "hover:bg-gray-50 cursor-pointer",
                      isLocked && "cursor-not-allowed opacity-60",
                    )}
                  >
                    {/* Status icon */}
                    <span className="mt-0.5 shrink-0">
                      {isLocked ? (
                        <Lock
                          className="h-4 w-4 text-gray-400"
                          aria-hidden="true"
                        />
                      ) : isCompleted ? (
                        <CheckCircle2
                          className="h-4 w-4 text-green-500"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className={cn(
                            "h-4 w-4",
                            isCurrent ? "text-blue-500" : "text-gray-300",
                          )}
                          aria-hidden="true"
                        />
                      )}
                    </span>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-xs text-gray-400">
                          {index + 1}.
                        </span>
                        <span
                          className={cn(
                            "text-sm truncate",
                            isCurrent
                              ? "font-semibold text-blue-700"
                              : isCompleted
                                ? "text-gray-500"
                                : "text-gray-700 font-medium",
                          )}
                        >
                          {lesson.title}
                        </span>
                      </div>

                      {/* Duration */}
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <span>{lesson.duration} menit</span>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </aside>
    </>
  );
}

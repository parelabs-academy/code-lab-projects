"use client";

import * as React from "react";
import { CheckCircle2, XCircle, ChevronLeft, ChevronRight, Trophy, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: QuizQuestion[];
  lessonTitle: string;
  onComplete: (_score: number, _passed: boolean) => void;
}

type QuizPhase = "answering" | "results";

// ─── Component ────────────────────────────────────────────────────────────────

export function QuizModal({
  isOpen,
  onClose,
  questions,
  lessonTitle,
  onComplete,
}: QuizModalProps) {
  const [phase, setPhase] = React.useState<QuizPhase>("answering");
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [selectedAnswers, setSelectedAnswers] = React.useState<
    Record<number, number>
  >({});
  const [isSubmitted, setIsSubmitted] = React.useState(false);

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex]!;
  const isLastQuestion = currentIndex === totalQuestions - 1;
  const hasAnsweredCurrent = selectedAnswers[currentIndex] !== undefined;

  // Calculate score
  const score = React.useMemo(() => {
    return questions.reduce((acc, q, i) => {
      return selectedAnswers[i] === q.correctIndex ? acc + 1 : acc;
    }, 0);
  }, [questions, selectedAnswers]);

  const scorePercent = Math.round((score / totalQuestions) * 100);
  const passed = scorePercent >= 60;

  // Reset state when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setPhase("answering");
      setCurrentIndex(0);
      setSelectedAnswers({});
      setIsSubmitted(false);
    }
  }, [isOpen]);

  const handleSelect = (optionIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [currentIndex]: optionIndex }));
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
    setPhase("results");
    onComplete(scorePercent, passed);
  };

  const handleRetake = () => {
    setPhase("answering");
    setCurrentIndex(0);
    setSelectedAnswers({});
    setIsSubmitted(false);
  };

  const progressValue =
    ((Object.keys(selectedAnswers).length) / totalQuestions) * 100;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Kuis: ${lessonTitle}`}
      description={
        phase === "answering"
          ? `Soal ${currentIndex + 1} dari ${totalQuestions}`
          : "Hasil Kuis"
      }
      size="lg"
    >
      {phase === "answering" ? (
        <div className="flex flex-col gap-5">
          {/* Progress bar */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">
                {Object.keys(selectedAnswers).length} dari {totalQuestions} dijawab
              </span>
              <span className="text-xs font-medium text-blue-600">
                {Math.round(progressValue)}%
              </span>
            </div>
            <Progress value={progressValue} size="sm" />
          </div>

          {/* Question */}
          <div>
            <p className="text-sm font-medium text-gray-500 mb-1">
              Pertanyaan {currentIndex + 1}
            </p>
            <p className="text-base font-semibold text-gray-900 leading-relaxed">
              {currentQuestion.question}
            </p>
          </div>

          {/* Options */}
          <fieldset>
            <legend className="sr-only">
              Pilih jawaban untuk pertanyaan {currentIndex + 1}
            </legend>
            <div className="flex flex-col gap-2.5">
              {currentQuestion.options.map((option, optIndex) => {
                const isSelected = selectedAnswers[currentIndex] === optIndex;

                return (
                  <button
                    key={optIndex}
                    onClick={() => handleSelect(optIndex)}
                    disabled={isSubmitted}
                    aria-pressed={isSelected}
                    className={cn(
                      "w-full text-left rounded-xl border px-4 py-3 text-sm",
                      "transition-all duration-150",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                      isSelected
                        ? "border-blue-500 bg-blue-50 text-blue-700 font-medium"
                        : "border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50",
                      isSubmitted && "cursor-not-allowed",
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={cn(
                          "h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 text-xs font-bold",
                          isSelected
                            ? "border-blue-500 bg-blue-500 text-white"
                            : "border-gray-300 text-gray-400",
                        )}
                      >
                        {String.fromCharCode(65 + optIndex)}
                      </span>
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              leftIcon={<ChevronLeft className="h-4 w-4" />}
            >
              Sebelumnya
            </Button>

            {isLastQuestion ? (
              <Button
                variant="primary"
                size="sm"
                onClick={handleSubmit}
                disabled={Object.keys(selectedAnswers).length < totalQuestions}
              >
                Kirim Jawaban
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={handleNext}
                disabled={!hasAnsweredCurrent}
                rightIcon={<ChevronRight className="h-4 w-4" />}
              >
                Berikutnya
              </Button>
            )}
          </div>
        </div>
      ) : (
        /* Results phase */
        <div className="flex flex-col gap-5">
          {/* Score summary */}
          <div
            className={cn(
              "rounded-2xl p-6 text-center",
              passed ? "bg-green-50" : "bg-red-50",
            )}
          >
            <div className="flex justify-center mb-3">
              {passed ? (
                <Trophy
                  className="h-12 w-12 text-amber-500"
                  aria-hidden="true"
                />
              ) : (
                <XCircle className="h-12 w-12 text-red-400" aria-hidden="true" />
              )}
            </div>
            <p
              className={cn(
                "text-3xl font-bold tabular-nums",
                passed ? "text-green-700" : "text-red-600",
              )}
            >
              {scorePercent}%
            </p>
            <p
              className={cn(
                "text-sm font-medium mt-1",
                passed ? "text-green-600" : "text-red-500",
              )}
            >
              {passed ? "Selamat, kamu lulus!" : "Belum lulus, coba lagi ya!"}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {score} dari {totalQuestions} jawaban benar
            </p>
            {passed && (
              <p className="text-xs text-amber-600 font-semibold mt-2 bg-amber-100 inline-block px-3 py-1 rounded-full">
                +10 Poin diberikan!
              </p>
            )}
          </div>

          {/* Answer review */}
          <div className="flex flex-col gap-3 max-h-64 overflow-y-auto scrollbar-thin">
            <h4 className="text-sm font-semibold text-gray-700">
              Review Jawaban
            </h4>
            {questions.map((q, qi) => {
              const userAnswer = selectedAnswers[qi];
              const isCorrect = userAnswer === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className={cn(
                    "rounded-xl border p-3",
                    isCorrect ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50",
                  )}
                >
                  <div className="flex items-start gap-2">
                    {isCorrect ? (
                      <CheckCircle2
                        className="h-4 w-4 text-green-500 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="h-4 w-4 text-red-500 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 leading-snug">
                        {qi + 1}. {q.question}
                      </p>
                      {!isCorrect && (
                        <p className="text-xs text-gray-500 mt-1">
                          Jawabanmu:{" "}
                          <span className="text-red-600 font-medium">
                            {userAnswer !== undefined ? (q.options[userAnswer] ?? "Tidak dijawab") : "Tidak dijawab"}
                          </span>
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-0.5">
                        Jawaban benar:{" "}
                        <span className="text-green-700 font-medium">
                          {q.options[q.correctIndex]}
                        </span>
                      </p>
                      {q.explanation && (
                        <p className="text-xs text-gray-500 mt-1 italic">
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRetake}
              leftIcon={<RefreshCw className="h-4 w-4" />}
              className="flex-1"
            >
              Ulangi Kuis
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={onClose}
              className="flex-1"
            >
              Selesai
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

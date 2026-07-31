"use client";

import * as React from "react";
import { Bot, X, Send, Minimize2 } from "lucide-react";
import { useChat } from "ai/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/Spinner";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AiTutorProps {
  courseTitle: string;
  lessonTitle: string;
  courseId?: string;
  lessonId?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AiTutor({
  courseTitle,
  lessonTitle,
  courseId,
  lessonId,
}: AiTutorProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const { messages, input, handleInputChange, handleSubmit, isLoading, error } =
    useChat({
      api: "/api/ai/tutor",
      body: { courseId, lessonId, courseTitle, lessonTitle },
      initialMessages: [
        {
          id: "welcome",
          role: "assistant",
          content: `Halo! Saya AI Tutor untuk kursus **${courseTitle}**. Saya siap membantu kamu memahami materi pelajaran ini. Apa yang ingin kamu tanyakan?`,
        },
      ],
    });

  // Auto-scroll to bottom on new messages
  React.useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Focus input when opened
  React.useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  return (
    <>
      {/* Floating trigger button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Buka AI Tutor"
          className={cn(
            "fixed bottom-6 right-6 z-40",
            "h-14 w-14 rounded-full bg-blue-600 text-white shadow-lg",
            "flex items-center justify-center",
            "hover:bg-blue-700 hover:shadow-xl transition-all duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
            "animate-bounce",
          )}
        >
          <Bot className="h-7 w-7" aria-hidden="true" />
        </button>
      )}

      {/* Chat panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="AI Tutor Chat"
          className={cn(
            "fixed bottom-6 right-6 z-40",
            "w-80 h-[420px] rounded-2xl bg-white shadow-2xl border border-gray-200",
            "flex flex-col overflow-hidden",
            "animate-fade-in",
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 px-4 py-3 bg-blue-600 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight">AI Tutor</p>
                <p className="text-xs text-blue-200 truncate">{lessonTitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Ciutkan chat"
                className="p-1.5 rounded-lg hover:bg-blue-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Minimize2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Tutup AI Tutor"
                className="p-1.5 rounded-lg hover:bg-blue-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto p-3 flex flex-col gap-3 scrollbar-thin"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                {message.role === "assistant" && (
                  <div
                    className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mr-2 mt-1"
                    aria-hidden="true"
                  >
                    <Bot className="h-3.5 w-3.5 text-blue-600" />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3 py-2 text-sm",
                    message.role === "user"
                      ? "bg-blue-600 text-white rounded-br-sm"
                      : "bg-gray-100 text-gray-800 rounded-bl-sm prose-lesson",
                  )}
                >
                  {message.role === "assistant" ? (
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        p: ({ children }) => (
                          <p className="mb-2 last:mb-0 text-sm leading-relaxed text-gray-800">
                            {children}
                          </p>
                        ),
                        code: ({ children, className }) => {
                          const isInline = !className;
                          return isInline ? (
                            <code className="bg-gray-200 text-blue-700 px-1 py-0.5 rounded text-xs font-mono">
                              {children}
                            </code>
                          ) : (
                            <code className="block bg-gray-800 text-gray-200 p-2 rounded text-xs font-mono overflow-x-auto">
                              {children}
                            </code>
                          );
                        },
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  ) : (
                    <p>{message.content}</p>
                  )}
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mr-2">
                  <Bot className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                </div>
                <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-3 py-2">
                  <Spinner size="sm" color="#3b82f6" />
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <p className="text-xs text-red-500 text-center">
                Gagal memuat respons. Coba lagi.
              </p>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 px-3 py-3 border-t border-gray-100"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={handleInputChange}
              placeholder="Tanya sesuatu..."
              aria-label="Pesan untuk AI Tutor"
              disabled={isLoading}
              className={cn(
                "flex-1 rounded-full border border-gray-300 bg-gray-50 px-4 py-2 text-sm",
                "placeholder:text-gray-400",
                "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                "disabled:opacity-50",
              )}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Kirim pesan"
              className={cn(
                "h-9 w-9 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0",
                "hover:bg-blue-700 transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                "disabled:opacity-50 disabled:cursor-not-allowed",
              )}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

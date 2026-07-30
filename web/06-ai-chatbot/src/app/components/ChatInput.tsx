"use client";

import { useRef, useEffect, KeyboardEvent } from "react";
import { Send, Square } from "lucide-react";
import clsx from "clsx";

interface ChatInputProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  isLoading: boolean;
  disabled?: boolean;
}

const SUGGESTIONS = [
  "Jelaskan perbedaan React vs Next.js",
  "Buatkan fungsi TypeScript untuk format Rupiah",
  "Apa itu REST API dan bagaimana cara kerjanya?",
  "Contoh penggunaan async/await di JavaScript",
];

export function ChatInput({
  value,
  onChange,
  onSubmit,
  onStop,
  isLoading,
  disabled,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [value]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && value.trim()) onSubmit();
    }
  };

  return (
    <div className="border-t border-gray-800 bg-gray-950 p-3 sm:p-4">
      {/* Suggestion chips — only show when input is empty */}
      {!value && !isLoading && (
        <div className="flex flex-wrap gap-2 mb-3">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => onChange(s)}
              className="text-xs px-3 py-1.5 rounded-full bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200 transition-colors border border-gray-700"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-end gap-2 bg-gray-900 border border-gray-700 rounded-2xl px-3 py-2 focus-within:border-blue-500 transition-colors">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Kirim pesan... (Enter untuk kirim, Shift+Enter untuk baris baru)"
          disabled={disabled}
          rows={1}
          className="flex-1 bg-transparent text-sm text-gray-100 placeholder-gray-500 resize-none outline-none min-h-[24px] max-h-[160px] scrollbar-thin py-1"
        />
        <button
          onClick={isLoading ? onStop : onSubmit}
          disabled={!isLoading && (!value.trim() || disabled)}
          className={clsx(
            "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all",
            isLoading
              ? "bg-red-500 hover:bg-red-400 text-white"
              : value.trim()
              ? "bg-blue-600 hover:bg-blue-500 text-white"
              : "bg-gray-700 text-gray-500 cursor-not-allowed"
          )}
          title={isLoading ? "Stop generating" : "Send message"}
        >
          {isLoading ? <Square className="w-3 h-3" /> : <Send className="w-3.5 h-3.5" />}
        </button>
      </div>
      <p className="text-center text-[10px] text-gray-600 mt-2">
        AI bisa membuat kesalahan. Verifikasi informasi penting.
      </p>
    </div>
  );
}

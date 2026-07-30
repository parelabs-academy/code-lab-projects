"use client";

import { useChat } from "ai/react";
import { useRef, useEffect, useState } from "react";
import { Trash2, Download } from "lucide-react";
import { personas, getPersona } from "@/app/lib/personas";
import { Persona } from "@/types";
import { ChatMessage, TypingIndicator } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { PersonaSelector } from "./PersonaSelector";

export function ChatWindow() {
  const [persona, setPersona] = useState<Persona>(personas[0]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [provider] = useState<"openai" | "anthropic">("openai");

  const { messages, input, handleInputChange, handleSubmit, isLoading, stop, setMessages } =
    useChat({
      api: "/api/chat",
      body: { personaId: persona.id, provider },
    });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handlePersonaChange = (newPersona: Persona) => {
    setPersona(newPersona);
    setMessages([]);
  };

  const handleClearChat = () => {
    if (window.confirm("Hapus semua pesan?")) setMessages([]);
  };

  const handleExportChat = () => {
    const text = messages
      .map((m) => `[${m.role.toUpperCase()}]\n${m.content}`)
      .join("\n\n---\n\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chat-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitMessage = () => {
    if (!input.trim() || isLoading) return;
    handleSubmit(new Event("submit") as any);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-950">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gray-900">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full ${persona.color} flex items-center justify-center text-lg`}>
            {persona.avatar}
          </div>
          <div>
            <div className="text-sm font-semibold text-white">{persona.name}</div>
            <div className="text-xs text-gray-500">{persona.description}</div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleExportChat}
            disabled={messages.length === 0}
            className="p-2 text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            title="Export chat"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={handleClearChat}
            disabled={messages.length === 0}
            className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            title="Clear chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Persona Selector */}
      <PersonaSelector selected={persona} onSelect={handlePersonaChange} />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4 gap-4">
            <div className={`w-16 h-16 rounded-full ${persona.color} flex items-center justify-center text-3xl shadow-lg`}>
              {persona.avatar}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white mb-1">{persona.name}</h2>
              <p className="text-sm text-gray-400 max-w-xs">{persona.description}</p>
            </div>
            <p className="text-xs text-gray-600">Mulai percakapan dengan mengirim pesan di bawah</p>
          </div>
        ) : (
          <div className="py-2">
            {messages.map((m, i) => (
              <ChatMessage
                key={m.id}
                message={{
                  id: m.id,
                  role: m.role as "user" | "assistant",
                  content: m.content,
                  createdAt: new Date(),
                }}
                persona={persona}
                isStreaming={isLoading && i === messages.length - 1 && m.role === "assistant"}
              />
            ))}
            {isLoading && messages[messages.length - 1]?.role === "user" && (
              <TypingIndicator persona={persona} />
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput
        value={input}
        onChange={(v) => handleInputChange({ target: { value: v } } as any)}
        onSubmit={handleSubmitMessage}
        onStop={stop}
        isLoading={isLoading}
      />
    </div>
  );
}

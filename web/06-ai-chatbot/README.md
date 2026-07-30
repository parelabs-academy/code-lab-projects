# 06 — AI Chatbot

Multi-persona AI chatbot dengan streaming responses, dibangun menggunakan **Next.js 15 App Router**, **Vercel AI SDK**, dan **OpenAI / Anthropic API**.

## Konsep yang Dipelajari

- **Next.js App Router** — Route Handler (`/api/chat`) untuk streaming
- **Vercel AI SDK** — `streamText`, `useChat` hook, data stream
- **React Hooks** — `useState`, `useEffect`, `useRef`
- **TypeScript** — typing ketat untuk message, persona, API
- **Streaming UI** — tampilan respons real-time karakter per karakter
- **Multi-provider** — switch antara OpenAI dan Anthropic

## Fitur

- 🤖 **4 persona AI** — General, Code Expert, Creative Writer, Data Analyst
- ⚡ **Streaming response** — teks muncul real-time seperti ChatGPT
- 📝 **Markdown rendering** — format kode, list, tabel di chat bubble
- 💾 **Export chat** — download percakapan sebagai file .txt
- 🚫 **Stop generation** — hentikan streaming di tengah jalan
- 💡 **Suggestion chips** — contoh pertanyaan untuk memulai
- 📱 **Mobile responsive** — layout adaptif semua ukuran layar

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 15 (App Router) |
| AI SDK | Vercel AI SDK v4 |
| LLM | OpenAI GPT-4o-mini / Anthropic Claude 3.5 Haiku |
| Styling | Tailwind CSS |
| Markdown | react-markdown + remark-gfm |
| Icons | lucide-react |

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env file
cp .env.example .env.local

# 3. Isi API key di .env.local
# OPENAI_API_KEY=sk-...
# ANTHROPIC_API_KEY=sk-ant-...

# 4. Jalankan dev server
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

## Struktur Project

```
src/
├── app/
│   ├── api/chat/route.ts     # Streaming API endpoint
│   ├── components/
│   │   ├── ChatWindow.tsx    # Komponen utama (orchestrator)
│   │   ├── ChatMessage.tsx   # Bubble pesan + markdown
│   │   ├── ChatInput.tsx     # Input area + suggestions
│   │   └── PersonaSelector.tsx
│   ├── lib/
│   │   └── personas.ts       # Definisi persona AI
│   ├── layout.tsx
│   └── page.tsx
└── types/
    └── index.ts
```

## Cara Kerja Streaming

```
User kirim pesan
       ↓
useChat hook (Vercel AI SDK) → POST /api/chat
       ↓
route.ts → streamText(model, messages)
       ↓
Server-Sent Events stream → client
       ↓
useChat update messages state secara real-time
       ↓
ChatMessage render teks + cursor berkedip
```

## Kustomisasi

Tambah persona baru di `src/app/lib/personas.ts`:

```typescript
{
  id: "translator",
  name: "Translator",
  description: "Terjemahan 50+ bahasa",
  avatar: "🌍",
  color: "bg-teal-500",
  systemPrompt: "You are a professional translator...",
}
```

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI Chatbot — PareLabs Code Lab",
  description: "Multi-persona AI chatbot built with Next.js, Vercel AI SDK, and OpenAI/Anthropic",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="h-full">
      <body className={`${inter.className} h-full bg-gray-950`}>{children}</body>
    </html>
  );
}

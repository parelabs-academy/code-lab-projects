import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "AcademyHub — Kuasai Skill Digital, AI & Programming",
    template: "%s | AcademyHub",
  },
  description:
    "Platform belajar online terbaik untuk menguasai skill digital, AI, dan programming. Belajar dari mentor berpengalaman dengan sertifikat resmi.",
  keywords: ["kursus online", "programming", "AI", "digital skills", "bootcamp"],
  authors: [{ name: "AcademyHub" }],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "AcademyHub",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="min-h-screen bg-white font-sans antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#1e293b",
              color: "#f8fafc",
              borderRadius: "0.5rem",
              fontSize: "0.875rem",
            },
            success: {
              iconTheme: { primary: "#22c55e", secondary: "#f8fafc" },
            },
            error: {
              iconTheme: { primary: "#ef4444", secondary: "#f8fafc" },
            },
          }}
        />
      </body>
    </html>
  );
}

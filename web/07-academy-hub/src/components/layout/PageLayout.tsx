import * as React from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PageLayoutProps {
  children: React.ReactNode;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function PageLayout({ children }: PageLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1" id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}

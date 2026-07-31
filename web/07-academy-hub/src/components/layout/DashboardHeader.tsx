"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Bell, ChevronDown, User, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";
import { Avatar } from "@/components/ui/Avatar";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DashboardHeaderProps {
  title?: string;
  user: {
    name: string;
    email: string;
    image?: string | null;
  };
  onMenuToggle: () => void;
  onLogout?: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function DashboardHeader({
  title,
  user,
  onMenuToggle,
  onLogout,
}: DashboardHeaderProps) {
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  // Close user menu on outside click
  React.useEffect(() => {
    if (!userMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [userMenuOpen]);

  // Close on escape
  React.useEffect(() => {
    if (!userMenuOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setUserMenuOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [userMenuOpen]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 sm:px-6">
      {/* Left: hamburger + page title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          aria-label="Toggle sidebar"
          className={cn(
            "lg:hidden p-2 rounded-lg text-gray-500",
            "hover:bg-gray-100 transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
          )}
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        {title && (
          <h1 className="text-lg font-semibold text-gray-900 truncate">
            {title}
          </h1>
        )}
      </div>

      {/* Right: notifications + user menu */}
      <div className="flex items-center gap-2">
        {/* Notifications bell (static) */}
        <button
          aria-label="Notifikasi"
          className={cn(
            "relative p-2 rounded-lg text-gray-500",
            "hover:bg-gray-100 transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
          )}
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
          {/* Static red dot indicator */}
          <span
            className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500"
            aria-label="Ada notifikasi baru"
          />
        </button>

        {/* User dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setUserMenuOpen((o) => !o)}
            aria-haspopup="true"
            aria-expanded={userMenuOpen}
            aria-label="Menu pengguna"
            className={cn(
              "flex items-center gap-2 rounded-lg px-2 py-1.5",
              "hover:bg-gray-100 transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
            )}
          >
            <Avatar src={user.image} name={user.name ?? "User"} size="sm" />
            <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-[120px] truncate">
              {user.name}
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-gray-400 transition-transform duration-150",
                userMenuOpen && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>

          {/* Dropdown panel */}
          {userMenuOpen && (
            <div
              role="menu"
              className={cn(
                "absolute right-0 top-full mt-1.5 w-52 rounded-xl border border-gray-200 bg-white shadow-lg",
                "animate-fade-in z-50 py-1",
              )}
            >
              {/* User info */}
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {user.name}
                </p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>

              <Link
                href={ROUTES.STUDENT.PROFILE}
                role="menuitem"
                onClick={() => setUserMenuOpen(false)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700",
                  "hover:bg-gray-50 transition-colors",
                )}
              >
                <User className="h-4 w-4 text-gray-400" aria-hidden="true" />
                Profil Saya
              </Link>

              <button
                role="menuitem"
                onClick={() => {
                  setUserMenuOpen(false);
                  onLogout?.();
                }}
                className={cn(
                  "flex w-full items-center gap-2 px-4 py-2.5 text-sm",
                  "text-red-600 hover:bg-red-50 transition-colors",
                )}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Keluar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

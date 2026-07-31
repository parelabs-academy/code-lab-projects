"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Star,
  CreditCard,
  User,
  PlusCircle,
  Users,
  BarChart3,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import type { UserRole } from "@/types";

// ─── Nav Items Config ─────────────────────────────────────────────────────────

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const STUDENT_NAV: NavItem[] = [
  { label: "Dashboard", href: ROUTES.STUDENT.DASHBOARD, icon: LayoutDashboard },
  { label: "Kursus Saya", href: ROUTES.STUDENT.MY_COURSES, icon: BookOpen },
  { label: "Poin Saya", href: ROUTES.STUDENT.POINTS, icon: Star },
  { label: "Transaksi", href: ROUTES.STUDENT.TRANSACTIONS, icon: CreditCard },
  { label: "Profil", href: ROUTES.STUDENT.PROFILE, icon: User },
];

const MENTOR_NAV: NavItem[] = [
  { label: "Dashboard", href: ROUTES.MENTOR.DASHBOARD, icon: LayoutDashboard },
  { label: "Kursus Saya", href: ROUTES.MENTOR.COURSES, icon: BookOpen },
  { label: "Buat Kursus", href: ROUTES.MENTOR.CREATE_COURSE, icon: PlusCircle },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", href: ROUTES.ADMIN.DASHBOARD, icon: LayoutDashboard },
  { label: "Pengguna", href: ROUTES.ADMIN.USERS, icon: Users },
  { label: "Kursus", href: ROUTES.ADMIN.COURSES, icon: BookOpen },
  { label: "Transaksi", href: ROUTES.ADMIN.TRANSACTIONS, icon: CreditCard },
  { label: "Analitik", href: ROUTES.ADMIN.ANALYTICS, icon: BarChart3 },
];

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  STUDENT: STUDENT_NAV,
  MENTOR: MENTOR_NAV,
  ADMIN: ADMIN_NAV,
};

const ROLE_LABEL: Record<UserRole, string> = {
  STUDENT: "Siswa",
  MENTOR: "Mentor",
  ADMIN: "Admin",
};

const ROLE_BADGE_VARIANT = {
  STUDENT: "primary",
  MENTOR: "success",
  ADMIN: "danger",
} as const;

// ─── Props ────────────────────────────────────────────────────────────────────

export interface DashboardSidebarProps {
  role: UserRole;
  user: {
    name: string;
    email: string;
    image?: string | null;
  };
  onLogout?: () => void;
  isOpen?: boolean; // mobile
  onClose?: () => void; // mobile
}

// ─── Component ────────────────────────────────────────────────────────────────

export function DashboardSidebar({
  role,
  user,
  onLogout,
  isOpen = true,
  onClose,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const navItems = NAV_BY_ROLE[role];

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

      {/* Sidebar */}
      <aside
        aria-label="Sidebar navigasi"
        className={cn(
          "fixed top-0 left-0 z-40 h-screen bg-white border-r border-gray-200",
          "flex flex-col transition-all duration-300 ease-in-out",
          // Desktop
          "hidden lg:flex",
          collapsed ? "lg:w-16" : "lg:w-64",
          // Mobile open override
          isOpen && "flex translate-x-0 w-64",
          !isOpen && "lg:flex -translate-x-full lg:translate-x-0",
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            "flex items-center h-16 px-4 border-b border-gray-100 shrink-0",
            collapsed ? "justify-center" : "gap-3",
          )}
        >
          <GraduationCap
            className="h-7 w-7 text-blue-600 shrink-0"
            aria-hidden="true"
          />
          {!collapsed && (
            <span className="font-bold text-gray-900 text-lg">AcademyHub</span>
          )}
        </div>

        {/* Nav */}
        <nav
          className="flex-1 overflow-y-auto py-4 px-2 space-y-1 scrollbar-thin"
          aria-label="Navigasi dashboard"
        >
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                  "transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                  collapsed && "justify-center px-2",
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 shrink-0",
                    isActive ? "text-blue-600" : "text-gray-400",
                  )}
                  aria-hidden="true"
                />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle (desktop only) */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          className={cn(
            "hidden lg:flex items-center justify-center",
            "mx-2 mb-2 p-2 rounded-lg text-gray-400",
            "hover:bg-gray-100 hover:text-gray-600 transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
          )}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        {/* User footer */}
        <div
          className={cn(
            "border-t border-gray-100 p-3 shrink-0",
            collapsed ? "flex flex-col items-center gap-2" : "flex flex-col gap-3",
          )}
        >
          {!collapsed && (
            <div className="flex items-center gap-3">
              <Avatar src={user.image} name={user.name ?? "User"} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {user.name}
                </p>
                <Badge variant={ROLE_BADGE_VARIANT[role]} size="sm">
                  {role === "ADMIN" && (
                    <ShieldCheck className="h-3 w-3 mr-0.5" aria-hidden="true" />
                  )}
                  {ROLE_LABEL[role]}
                </Badge>
              </div>
            </div>
          )}

          {collapsed && (
            <Avatar src={user.image} name={user.name ?? "User"} size="sm" />
          )}

          <button
            onClick={onLogout}
            aria-label="Keluar"
            title={collapsed ? "Keluar" : undefined}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium",
              "text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors w-full",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
              collapsed && "justify-center px-2",
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Keluar</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

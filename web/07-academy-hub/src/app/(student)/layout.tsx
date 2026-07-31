import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { ROUTES } from "@/constants/routes";

const NAV_ITEMS = [
  { href: ROUTES.STUDENT.DASHBOARD, label: "Dashboard", icon: "🏠" },
  { href: ROUTES.STUDENT.MY_COURSES, label: "Kursus Saya", icon: "📚" },
  { href: ROUTES.STUDENT.POINTS, label: "Poin", icon: "⭐" },
  { href: ROUTES.STUDENT.TRANSACTIONS, label: "Transaksi", icon: "💳" },
];

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect(ROUTES.LOGIN);
  }

  const user = session.user;
  const initials = (user.name ?? user.email ?? "U")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* ── Sidebar ─────────────────────────────────────────────────────────── */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        {/* Brand */}
        <div className="flex h-16 items-center border-b border-slate-200 px-6">
          <Link href={ROUTES.HOME} className="text-lg font-bold text-blue-600">
            Academy<span className="text-slate-900">Hub</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6">
            <Link
              href={ROUTES.COURSES}
              className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
            >
              <span className="text-base">🔍</span>
              Jelajahi Kursus
            </Link>
          </div>
        </nav>

        {/* User profile */}
        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3 rounded-xl p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user.name ?? "Student"}
              </p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main area ───────────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <Link href={ROUTES.HOME} className="text-base font-bold text-blue-600 lg:hidden">
            Academy<span className="text-slate-900">Hub</span>
          </Link>

          <div className="flex items-center gap-3 lg:ml-auto">
            <Link
              href={ROUTES.COURSES}
              className="hidden text-sm text-slate-600 hover:text-blue-600 sm:block"
            >
              Jelajahi Kursus
            </Link>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
              {initials}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}

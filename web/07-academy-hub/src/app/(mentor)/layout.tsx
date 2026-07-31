import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { ROUTES } from "@/constants/routes";

const NAV_ITEMS = [
  { href: ROUTES.MENTOR.DASHBOARD, label: "Dashboard", icon: "📊" },
  { href: ROUTES.MENTOR.COURSES, label: "Kursus Saya", icon: "📚" },
  { href: ROUTES.MENTOR.CREATE_COURSE, label: "Buat Kursus", icon: "➕" },
];

export default async function MentorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;

  if (!session?.user) {
    redirect(ROUTES.LOGIN);
  }

  if (role !== "MENTOR" && role !== "ADMIN") {
    redirect(ROUTES.STUDENT.DASHBOARD);
  }

  const initials = (session.user.name ?? "M")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-6">
          <Link href={ROUTES.HOME} className="text-lg font-bold text-blue-600">
            Academy<span className="text-slate-900">Hub</span>
          </Link>
          <span className="ml-2 rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
            Mentor
          </span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-purple-50 hover:text-purple-700"
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3 rounded-xl p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-600 text-sm font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {session.user.name ?? "Mentor"}
              </p>
              <p className="truncate text-xs text-slate-500">{session.user.email}</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <span className="text-sm font-semibold text-slate-700">
            Portal Mentor
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
            {initials}
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin — Users" };

interface PageProps {
  searchParams: Promise<{
    search?: string;
    role?: string;
    page?: string;
  }>;
}

const PAGE_SIZE = 20;

const ROLE_TABS = [
  { value: "", label: "Semua" },
  { value: "STUDENT", label: "Student" },
  { value: "MENTOR", label: "Mentor" },
  { value: "ADMIN", label: "Admin" },
];

const ROLE_BADGE: Record<string, string> = {
  STUDENT: "bg-blue-100 text-blue-700",
  MENTOR: "bg-purple-100 text-purple-700",
  ADMIN: "bg-red-100 text-red-600",
};

export default async function AdminUsersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const search = params.search ?? "";
  const role = params.role ?? "";
  const page = Math.max(1, parseInt(params.page ?? "1", 10));

  const where = {
    ...(role && { role: role as "STUDENT" | "MENTOR" | "ADMIN" }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" as const } },
        { email: { contains: search, mode: "insensitive" as const } },
      ],
    }),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { enrollments: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  function buildUrl(overrides: Record<string, string | number>) {
    const p = new URLSearchParams();
    if (search) p.set("search", search);
    if (role) p.set("role", role);
    if (page > 1) p.set("page", String(page));
    Object.entries(overrides).forEach(([k, v]) => {
      if (v) p.set(k, String(v));
      else p.delete(k);
    });
    return `/admin/users${p.toString() ? `?${p.toString()}` : ""}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manajemen Users</h1>
        <p className="mt-1 text-slate-500">{total} user terdaftar</p>
      </div>

      {/* Search + filters */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <form className="flex flex-1 gap-2">
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="Cari nama atau email..."
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-400/20"
          />
          {role && <input type="hidden" name="role" value={role} />}
          <button
            type="submit"
            className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700"
          >
            Cari
          </button>
        </form>
      </div>

      {/* Role tabs */}
      <div className="flex gap-2">
        {ROLE_TABS.map((tab) => (
          <a
            key={tab.value}
            href={buildUrl({ role: tab.value, page: "1" })}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              role === tab.value
                ? "bg-red-600 text-white"
                : "border border-slate-300 text-slate-600 hover:border-red-400"
            }`}
          >
            {tab.label}
          </a>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500">
                  Pengguna
                </th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">
                  Role
                </th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">
                  Kursus
                </th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500">
                  Status
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500">
                  Bergabung
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">
                        {(user.name ?? user.email ?? "U").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">
                          {user.name ?? "(no name)"}
                        </p>
                        <p className="text-xs text-slate-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        ROLE_BADGE[user.role] ?? "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center text-slate-700">
                    {user._count.enrollments}
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        user.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {user.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs text-slate-400">
                    {new Date(user.createdAt).toLocaleDateString("id-ID")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <a
              href={buildUrl({ page: page - 1 })}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:border-red-400"
            >
              ← Sebelumnya
            </a>
          )}
          <span className="text-sm text-slate-500">
            Halaman {page} dari {totalPages}
          </span>
          {page < totalPages && (
            <a
              href={buildUrl({ page: page + 1 })}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:border-red-400"
            >
              Selanjutnya →
            </a>
          )}
        </div>
      )}
    </div>
  );
}

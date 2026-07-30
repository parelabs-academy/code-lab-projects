"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/dashboard/orders", label: "Pesanan", icon: "🛒" },
  { href: "/dashboard/products", label: "Produk", icon: "📦" },
  { href: "/dashboard/customers", label: "Pelanggan", icon: "👥" },
];

export function Sidebar() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  }

  return (
    <aside className="hidden w-64 flex-shrink-0 flex-col border-r border-gray-200 bg-white md:flex">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-gray-200 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-lg">
          🏪
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900">TokoNusantara</p>
          <p className="text-xs text-gray-400">Admin Panel</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Menu Utama
        </p>
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
              isActive(item.href)
                ? "bg-blue-50 text-blue-700"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            }`}
          >
            <span className="text-base">{item.icon}</span>
            <span>{item.label}</span>
            {isActive(item.href) && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-500" />
            )}
          </Link>
        ))}
      </nav>

      {/* Bottom user section */}
      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
            AJ
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-900">
              Admin John
            </p>
            <p className="truncate text-xs text-gray-400">admin@tokonusantara.id</p>
          </div>
          <button className="text-gray-400 hover:text-gray-600 transition-colors" title="Keluar">
            ↗
          </button>
        </div>
      </div>
    </aside>
  );
}

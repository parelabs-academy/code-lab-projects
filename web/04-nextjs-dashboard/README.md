# Proyek 04: Next.js Business Dashboard

Dashboard analitik bisnis untuk toko e-commerce fiktif **TokoNusantara**, dibangun dengan Next.js 14 App Router, TypeScript, dan Tailwind CSS.

## Tech Stack

| Teknologi | Versi | Kegunaan |
|---|---|---|
| Next.js | 15.x | React framework + App Router |
| React | 19.x | UI library |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 3.x | Utility-first styling |

## Fitur

- **Dashboard Overview** — Stat cards (revenue, orders, customers, avg order), revenue bar chart (pure CSS, no lib), tabel pesanan terbaru, top produk, activity feed
- **Halaman Pesanan** — Tabel lengkap dengan filter per status, pagination client-side
- **Halaman Produk** — Analisis performa produk dengan bar progress kontribusi
- **Halaman Pelanggan** — Daftar pelanggan dengan avatar warna otomatis, filter status, pagination
- **Sidebar** — Navigasi dengan active state detection via `usePathname()`
- **Mobile Menu** — Drawer overlay untuk layar kecil, auto-close saat navigasi
- **Fully TypeScript** — Semua data, props, dan state diberi tipe yang ketat

## Konsep Kurikulum yang Didemonstrasikan

### Next.js App Router
- **File-based routing** — Struktur folder `app/dashboard/orders/page.tsx` otomatis menjadi route `/dashboard/orders`
- **Server Components** — Halaman seperti `dashboard/page.tsx` dan `products/page.tsx` adalah Server Components; data diambil langsung tanpa `useEffect`
- **Client Components** — Komponen interaktif (`"use client"`) seperti halaman orders dan customers yang butuh `useState`
- **Layouts** — `layout.tsx` wraps semua halaman dengan sidebar dan header tanpa re-render
- **Metadata API** — SEO-friendly `export const metadata` di setiap halaman
- **`redirect()`** — Root page `/` redirect ke `/dashboard` server-side

### TypeScript
- Interface dan type definitions di `src/types/index.ts`
- Generic types: `PaginatedResult<T>`
- Union types: `OrderStatus`, `ProductTrend`, `CustomerStatus`
- Typed component props

### React Patterns
- `useMemo` untuk filtered + paginated data (menghindari re-computation tiap render)
- `useEffect` untuk side effects (lock body scroll, close menu on route change)
- Controlled state: filter aktif, halaman saat ini
- Lifting state up: filter dan pagination dikelola di page level

### Tailwind CSS
- Responsive grid: `grid-cols-1 sm:grid-cols-2 xl:grid-cols-4`
- Conditional classes dengan template literals
- Komponen yang dapat di-reuse dengan prop-driven styling
- Dark/light UI pattern dengan ring borders

### Data Layer
- Centralized mock data di `lib/data.ts` — satu sumber kebenaran
- Pure functions tanpa side effects
- Pagination logic: `total`, `page`, `limit`, `totalPages`

## Cara Menjalankan

```bash
# 1. Masuk ke direktori proyek
cd 04-nextjs-dashboard

# 2. Install dependencies
npm install

# 3. Jalankan development server
npm run dev

# 4. Buka di browser
# http://localhost:3000
```

## Struktur Proyek

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout (sidebar + header)
│   ├── page.tsx            # Redirect ke /dashboard
│   ├── globals.css         # Tailwind base styles
│   └── dashboard/
│       ├── page.tsx        # Dashboard overview (Server Component)
│       ├── orders/
│       │   └── page.tsx    # Orders table (Client Component)
│       ├── products/
│       │   └── page.tsx    # Product performance (Server Component)
│       └── customers/
│           └── page.tsx    # Customer list (Client Component)
├── components/
│   ├── layout/             # Structural components
│   │   ├── Sidebar.tsx     # Navigation sidebar
│   │   ├── Header.tsx      # Top bar
│   │   └── MobileMenu.tsx  # Mobile drawer
│   ├── dashboard/          # Feature components
│   │   ├── StatCard.tsx    # Metric card
│   │   ├── RevenueChart.tsx # Pure CSS bar chart
│   │   ├── OrdersTable.tsx # Orders table
│   │   ├── TopProducts.tsx # Top 5 products
│   │   └── ActivityFeed.tsx # Activity timeline
│   └── ui/                 # Reusable UI primitives
│       ├── Badge.tsx       # Status badge
│       ├── Avatar.tsx      # Initials avatar
│       └── Skeleton.tsx    # Loading skeletons
├── lib/
│   └── data.ts             # All mock data + helper functions
└── types/
    └── index.ts            # TypeScript type definitions
```

## Keputusan Desain

**Mengapa tidak ada chart library?**
`RevenueChart.tsx` dibangun dari div murni dengan Tailwind. Ini mendemonstrasikan bahwa CSS positioning dan percentage-based heights cukup untuk chart sederhana — tanpa menambah bundle size dengan library seperti Chart.js atau Recharts.

**Mengapa mock data di lib/data.ts dan bukan database?**
Fokus proyek ini adalah arsitektur frontend. Semua fungsi di `data.ts` (seperti `getCustomers(page, limit)`) dirancang agar bisa digantikan dengan Prisma/fetch call nyata tanpa mengubah kode di halaman manapun.

**Server vs Client Components**
Halaman yang hanya menampilkan data statis (overview, products) adalah Server Components. Halaman yang butuh interaksi user (filter, pagination) menggunakan `"use client"`.

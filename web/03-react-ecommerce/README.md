# TechMart — React E-Commerce Showcase

Proyek showcase e-commerce berbasis React yang dibuat untuk **Pare Labs Web Development Bootcamp**. Proyek ini mendemonstrasikan best practice modern dalam pengembangan frontend dengan React 18, TypeScript, dan Tailwind CSS.

---

## Fitur Utama

- **Halaman Beranda** — Hero section dengan gradient, kategori produk, produk unggulan, dan value proposition banner
- **Halaman Produk** — Katalog lengkap dengan filter kategori (checkbox), rentang harga (slider), pencarian real-time, dan sorting (harga, rating, nama)
- **Halaman Detail Produk** — Gambar produk besar, info lengkap, rating bintang, selector jumlah, tombol add-to-cart, dan produk serupa
- **Keranjang Belanja** — Sidebar slide-out dengan backdrop, manajemen jumlah item, kalkulasi subtotal + ongkir, progress bar gratis ongkir, dan halaman cart penuh
- **Persisten Keranjang** — Data keranjang disimpan di `localStorage` via Zustand persist middleware
- **Responsive Design** — Mobile-first, 1 kolom → 2 kolom → 3 kolom untuk grid produk
- **Loading Skeleton** — Animasi skeleton saat produk pertama kali dimuat
- **TypeScript penuh** — Semua komponen, hook, dan store diketik secara ketat

---

## Tech Stack

| Teknologi | Versi | Fungsi |
|---|---|---|
| **React** | 18.3 | UI library |
| **TypeScript** | 5.6 | Type safety |
| **Vite** | 5.4 | Build tool & dev server |
| **Tailwind CSS** | 3.4 | Utility-first styling |
| **Zustand** | 5.0 | State management (cart) |
| **React Router** | 6.27 | Client-side routing |

---

## Cara Menjalankan

### Prasyarat
- Node.js 18+ dan npm/pnpm/yarn

### Langkah Instalasi

```bash
# 1. Masuk ke direktori proyek
cd 03-react-ecommerce

# 2. Install dependencies
npm install

# 3. Jalankan development server
npm run dev

# 4. Buka browser di http://localhost:5173
```

### Script Lainnya

```bash
# Build untuk production
npm run build

# Preview production build
npm run preview
```

---

## Struktur Proyek

```
src/
├── types/index.ts          # Type definitions (Product, CartItem, Category)
├── data/products.ts        # 12 produk statis dengan data realistis
├── store/cartStore.ts      # Zustand store dengan localStorage persistence
├── hooks/
│   ├── useProducts.ts      # Filter, sort, search logic
│   └── useLocalStorage.ts  # Generic localStorage hook
├── utils/format.ts         # Helper formatting (Rupiah, truncate)
├── components/
│   ├── layout/             # Navbar (sticky + cart badge) & Footer
│   ├── ui/                 # Button, Badge, EmptyState
│   ├── product/            # ProductCard, ProductGrid, ProductSkeleton
│   └── cart/               # CartSidebar, CartItem, CartSummary
└── pages/
    ├── HomePage.tsx         # Hero + featured products
    ├── ProductsPage.tsx     # Katalog + filter sidebar
    ├── ProductDetailPage.tsx # Detail + related products
    └── CartPage.tsx         # Full-page cart view
```

---

## Konsep yang Dipelajari

Proyek ini mencakup konsep-konsep berikut yang relevan untuk developer React profesional:

1. **Component Composition** — Memecah UI menjadi komponen kecil dan reusable
2. **Custom Hooks** — `useProducts` mengabstraksi logika filter/sort/search
3. **State Management** — Zustand sebagai alternatif Redux yang lebih ringan
4. **URL State** — Sinkronisasi filter dengan query parameter (`?category=Electronics`)
5. **TypeScript Generics** — `useLocalStorage<T>` yang type-safe
6. **Accessibility** — `aria-label`, `role`, keyboard navigation (Escape untuk tutup cart)
7. **Performance** — `useMemo` untuk computed filtered products
8. **Responsive Design** — Tailwind breakpoints dan mobile-first approach

---

## Catatan

- Tidak ada backend — semua data statis dari `src/data/products.ts`
- Checkout button menampilkan alert (fitur demo)
- Format harga menggunakan `Intl.NumberFormat` dengan locale `id-ID`
- Keranjang persisten menggunakan Zustand `persist` middleware ke localStorage

---

*Dibuat dengan ❤️ untuk Pare Labs Web Development Bootcamp*

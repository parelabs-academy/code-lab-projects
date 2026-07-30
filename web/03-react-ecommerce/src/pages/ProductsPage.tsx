import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Category, SortOption } from '@/types'
import { useProducts } from '@/hooks/useProducts'
import { ProductGrid } from '@/components/product/ProductGrid'
import { MIN_PRICE, MAX_PRICE } from '@/data/products'
import { formatPrice } from '@/utils/format'

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'price-asc', label: 'Harga: Termurah' },
  { value: 'price-desc', label: 'Harga: Termahal' },
  { value: 'rating', label: 'Rating Tertinggi' },
  { value: 'name-asc', label: 'Nama: A–Z' },
]

const ALL_CATEGORIES = Object.values(Category)

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const initialCategory = searchParams.get('category') as Category | null

  const {
    filteredProducts,
    isLoading,
    totalCount,
    filter,
    setFilter,
    resetFilter,
    toggleCategory,
  } = useProducts({
    categories: initialCategory ? [initialCategory] : [],
    minPrice: MIN_PRICE,
    maxPrice: MAX_PRICE,
  })

  // Sync URL param on category change
  useEffect(() => {
    const catParam = searchParams.get('category')
    if (catParam && !filter.categories.includes(catParam as Category)) {
      setSearchParams({})
    }
  }, [filter.categories]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleReset = () => {
    resetFilter()
    setSearchParams({})
  }

  const activeFilterCount =
    filter.categories.length +
    (filter.minPrice > MIN_PRICE || filter.maxPrice < MAX_PRICE ? 1 : 0) +
    (filter.search ? 1 : 0)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 mb-1">Semua Produk</h1>
        <p className="text-slate-500 text-sm">
          {isLoading ? 'Memuat produk…' : `Menampilkan ${totalCount} produk`}
        </p>
      </div>

      <div className="flex gap-8">
        {/* ── Sidebar Filters (desktop) ───────────────────────────────── */}
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <FilterPanel
            filter={filter}
            setFilter={setFilter}
            toggleCategory={toggleCategory}
            onReset={handleReset}
            activeFilterCount={activeFilterCount}
          />
        </aside>

        {/* ── Main content ────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          {/* Top bar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            {/* Search */}
            <div className="relative flex-1">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
              <input
                type="search"
                placeholder="Cari produk, kategori, atau tag…"
                value={filter.search}
                onChange={(e) => setFilter({ search: e.target.value })}
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              />
            </div>

            {/* Sort */}
            <select
              value={filter.sortBy}
              onChange={(e) => setFilter({ sortBy: e.target.value as SortOption })}
              className="px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-700 cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {/* Mobile filter toggle */}
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filter
              {activeFilterCount > 0 && (
                <span className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Active filter chips */}
          {filter.categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {filter.categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full hover:bg-blue-100 transition-colors"
                >
                  {cat}
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              ))}
              <button
                onClick={handleReset}
                className="text-xs text-slate-400 hover:text-red-500 transition-colors px-2"
              >
                Hapus semua
              </button>
            </div>
          )}

          {/* Product grid */}
          <ProductGrid
            products={filteredProducts}
            isLoading={isLoading}
            onReset={handleReset}
          />
        </div>
      </div>

      {/* Mobile filter bottom sheet */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-slate-800">Filter Produk</h2>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <FilterPanel
              filter={filter}
              setFilter={setFilter}
              toggleCategory={toggleCategory}
              onReset={handleReset}
              activeFilterCount={activeFilterCount}
              onApply={() => setMobileFiltersOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

// ── Filter Panel Component ─────────────────────────────────────────────────

interface FilterPanelProps {
  filter: ReturnType<typeof useProducts>['filter']
  setFilter: ReturnType<typeof useProducts>['setFilter']
  toggleCategory: ReturnType<typeof useProducts>['toggleCategory']
  onReset: () => void
  activeFilterCount: number
  onApply?: () => void
}

function FilterPanel({
  filter,
  toggleCategory,
  setFilter,
  onReset,
  activeFilterCount,
  onApply,
}: FilterPanelProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">Filter</h3>
        {activeFilterCount > 0 && (
          <button
            onClick={onReset}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium"
          >
            Reset ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Category filter */}
      <div>
        <h4 className="text-sm font-medium text-slate-700 mb-3">Kategori</h4>
        <div className="space-y-2">
          {ALL_CATEGORIES.map((cat) => (
            <label
              key={cat}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <input
                type="checkbox"
                checked={filter.categories.includes(cat)}
                onChange={() => toggleCategory(cat)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                {cat}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div>
        <h4 className="text-sm font-medium text-slate-700 mb-3">
          Rentang Harga
        </h4>
        <div className="space-y-3">
          <input
            type="range"
            min={MIN_PRICE}
            max={MAX_PRICE}
            step={100000}
            value={filter.maxPrice === Infinity ? MAX_PRICE : filter.maxPrice}
            onChange={(e) => setFilter({ maxPrice: Number(e.target.value) })}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <div className="flex justify-between text-xs text-slate-500">
            <span>{formatPrice(MIN_PRICE)}</span>
            <span className="font-medium text-blue-600">
              {formatPrice(filter.maxPrice === Infinity ? MAX_PRICE : filter.maxPrice)}
            </span>
          </div>
        </div>
      </div>

      {/* Availability */}
      <div>
        <h4 className="text-sm font-medium text-slate-700 mb-3">Ketersediaan</h4>
        <label className="flex items-center gap-2.5 cursor-pointer group">
          <input
            type="checkbox"
            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
            defaultChecked={false}
          />
          <span className="text-sm text-slate-600 group-hover:text-slate-900">
            Stok tersedia saja
          </span>
        </label>
      </div>

      {/* Apply button (mobile) */}
      {onApply && (
        <button
          onClick={onApply}
          className="w-full bg-blue-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          Terapkan Filter
        </button>
      )}
    </div>
  )
}

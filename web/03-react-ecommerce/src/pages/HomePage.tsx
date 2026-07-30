import { Link, useNavigate } from 'react-router-dom'
import { Category } from '@/types'
import { featuredProducts } from '@/data/products'
import { ProductCard } from '@/components/product/ProductCard'
import { Button } from '@/components/ui/Button'

const categoryConfig: {
  value: Category
  label: string
  emoji: string
  description: string
  color: string
}[] = [
  {
    value: Category.Electronics,
    label: 'Elektronik',
    emoji: '💻',
    description: 'Laptop, HP, Smartwatch',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    value: Category.Clothing,
    label: 'Fashion',
    emoji: '👗',
    description: 'Kaos, Jaket, Sneakers',
    color: 'from-purple-500 to-pink-600',
  },
  {
    value: Category.Books,
    label: 'Buku',
    emoji: '📚',
    description: 'Programming, Desain, Bisnis',
    color: 'from-amber-500 to-orange-600',
  },
  {
    value: Category.Home,
    label: 'Rumah',
    emoji: '🏠',
    description: 'Lampu, Kopi, Dekorasi',
    color: 'from-green-500 to-teal-600',
  },
]

export function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen">
      {/* ── Hero Section ───────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900">
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500 rounded-full opacity-10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500 rounded-full opacity-10 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 text-sm font-medium px-4 py-2 rounded-full mb-6 border border-blue-500/30">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
              </span>
              Stok terbatas — Belanja sekarang!
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
              Belanja Lebih Mudah,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
                Harga Lebih Hemat
              </span>
            </h1>

            <p className="text-lg text-slate-300 leading-relaxed mb-8 max-w-xl">
              Temukan ribuan produk pilihan dari kategori elektronik, fashion, buku, dan peralatan
              rumah. Gratis ongkir untuk setiap pembelian di atas Rp 500.000.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                onClick={() => navigate('/products')}
                className="bg-blue-500 hover:bg-blue-400 text-white shadow-lg shadow-blue-500/30"
              >
                Lihat Semua Produk
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate('/products?category=Electronics')}
                className="border-slate-600 text-slate-200 hover:bg-white/10 hover:border-slate-500"
              >
                Elektronik Terbaru
              </Button>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-8 mt-12">
              {[
                { value: '12+', label: 'Produk Pilihan' },
                { value: '4', label: 'Kategori' },
                { value: '4.7★', label: 'Rating Rata-rata' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Category Pills ──────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Belanja per Kategori</h2>
          <p className="text-slate-500">Temukan produk sesuai kebutuhanmu</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categoryConfig.map((cat) => (
            <Link
              key={cat.value}
              to={`/products?category=${cat.value}`}
              className="group relative overflow-hidden rounded-2xl p-6 text-white hover:scale-105 transition-transform duration-200 shadow-lg"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${cat.color}`} />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-200" />
              <div className="relative">
                <div className="text-4xl mb-3">{cat.emoji}</div>
                <h3 className="font-bold text-lg leading-tight">{cat.label}</h3>
                <p className="text-sm text-white/75 mt-1">{cat.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Featured Products ───────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-1">Produk Unggulan</h2>
            <p className="text-slate-500">Pilihan terbaik yang paling banyak diminati</p>
          </div>
          <Link
            to="/products"
            className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1 transition-colors"
          >
            Lihat semua
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* ── Value Props Banner ──────────────────────────────────────────── */}
      <section className="bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: '🚚', title: 'Gratis Ongkir', desc: 'Pembelian min. Rp 500.000' },
              { icon: '🔒', title: 'Pembayaran Aman', desc: 'SSL 256-bit encrypted' },
              { icon: '↩️', title: 'Mudah Retur', desc: '30 hari garansi kepuasan' },
              { icon: '📞', title: 'Dukungan 24/7', desc: 'Siap membantu kapan saja' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">{item.icon}</span>
                <div>
                  <h3 className="font-semibold text-slate-800 text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

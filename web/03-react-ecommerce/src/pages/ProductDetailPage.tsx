import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getProductById, getRelatedProducts } from '@/data/products'
import { useCartStore } from '@/store/cartStore'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ProductCard } from '@/components/product/ProductCard'
import { formatPrice } from '@/utils/format'
import { EmptyState } from '@/components/ui/EmptyState'

const categoryBgMap: Record<string, string> = {
  Electronics: 'from-blue-50 to-indigo-100',
  Clothing: 'from-purple-50 to-pink-100',
  Books: 'from-amber-50 to-orange-100',
  Home: 'from-green-50 to-teal-100',
}

function StarRating({ rating, size = 'md' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = size === 'lg' ? 'w-5 h-5' : size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`${sizeClass} ${
            star <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'
          }`}
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  const addItem = useCartStore((s) => s.addItem)
  const openCart = useCartStore((s) => s.openCart)

  const product = id ? getProductById(id) : undefined

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          icon="😕"
          title="Produk tidak ditemukan"
          description="Produk yang kamu cari mungkin sudah tidak tersedia atau link tidak valid."
          actionLabel="Kembali ke Produk"
          onAction={() => navigate('/products')}
        />
      </div>
    )
  }

  const relatedProducts = getRelatedProducts(product)
  const bgGradient = categoryBgMap[product.category] ?? 'from-slate-50 to-slate-100'
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem(product)
    }
    setAdded(true)
    openCart()
    setTimeout(() => setAdded(false), 2000)
  }

  const updateQty = (delta: number) => {
    setQuantity((q) => Math.max(1, Math.min(99, q + delta)))
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-400 mb-6">
        <Link to="/" className="hover:text-slate-600 transition-colors">Beranda</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-slate-600 transition-colors">Produk</Link>
        <span>/</span>
        <Link
          to={`/products?category=${product.category}`}
          className="hover:text-slate-600 transition-colors"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-slate-600 font-medium truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Product detail */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
        {/* Image */}
        <div
          className={`relative rounded-3xl bg-gradient-to-br ${bgGradient} aspect-square flex items-center justify-center overflow-hidden`}
        >
          <span className="text-[10rem] select-none" role="img" aria-label={product.name}>
            {product.image}
          </span>
          {discount > 0 && (
            <span className="absolute top-4 left-4 bg-red-500 text-white text-sm font-bold px-3 py-1.5 rounded-xl shadow-lg">
              Hemat {discount}%
            </span>
          )}
          {!product.inStock && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
              <span className="bg-slate-800 text-white font-semibold px-6 py-3 rounded-full text-lg">
                Stok Habis
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-5">
          {/* Category + stock */}
          <div className="flex items-center gap-3">
            <Badge category={product.category}>{product.category}</Badge>
            {product.inStock ? (
              <span className="flex items-center gap-1.5 text-xs text-green-600 font-medium">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                Stok Tersedia
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs text-red-500 font-medium">
                <span className="w-2 h-2 bg-red-500 rounded-full" />
                Stok Habis
              </span>
            )}
          </div>

          {/* Name */}
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <StarRating rating={product.rating} size="lg" />
            <span className="font-semibold text-slate-800">{product.rating.toFixed(1)}</span>
            <span className="text-slate-400 text-sm">
              ({product.reviewCount.toLocaleString('id-ID')} ulasan)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-900">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <>
                <span className="text-lg text-slate-400 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
                <span className="bg-red-100 text-red-600 text-sm font-bold px-2 py-0.5 rounded-lg">
                  -{discount}%
                </span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="text-slate-600 leading-relaxed">{product.description}</p>

          {/* Tags */}
          {product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-slate-100 text-slate-600 text-xs rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="border-t border-slate-100 pt-5 space-y-4">
            {/* Quantity selector */}
            {product.inStock && (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-slate-700">Jumlah:</span>
                <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
                  <button
                    onClick={() => updateQty(-1)}
                    disabled={quantity <= 1}
                    className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-lg font-medium"
                    aria-label="Kurangi jumlah"
                  >
                    −
                  </button>
                  <span className="w-12 text-center font-bold text-slate-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    onClick={() => updateQty(1)}
                    disabled={quantity >= 99}
                    className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-lg font-medium"
                    aria-label="Tambah jumlah"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                variant={added ? 'secondary' : 'primary'}
                disabled={!product.inStock}
                onClick={handleAddToCart}
                className="flex-1"
              >
                {added ? (
                  <>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Ditambahkan ke Keranjang!
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-8 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
                    </svg>
                    {product.inStock ? 'Tambah ke Keranjang' : 'Stok Habis'}
                  </>
                )}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate('/cart')}
                className="flex-1 sm:flex-none"
              >
                Lihat Keranjang
              </Button>
            </div>

            {/* Perks */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {[
                { icon: '🚚', label: 'Gratis ongkir min. Rp 500rb' },
                { icon: '↩️', label: 'Retur 30 hari' },
                { icon: '🔒', label: 'Transaksi aman' },
              ].map((perk) => (
                <div
                  key={perk.label}
                  className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 rounded-xl px-3 py-2"
                >
                  <span>{perk.icon}</span>
                  <span>{perk.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            Produk Serupa
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

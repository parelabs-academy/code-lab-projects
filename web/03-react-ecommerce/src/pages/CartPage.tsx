import { Link } from 'react-router-dom'
import { useCartStore } from '@/store/cartStore'
import { CartItem } from '@/components/cart/CartItem'
import { CartSummary } from '@/components/cart/CartSummary'
import { Button } from '@/components/ui/Button'

export function CartPage() {
  const items = useCartStore((s) => s.items)
  const clearCart = useCartStore((s) => s.clearCart)
  const totalItems = useCartStore((s) => s.totalItems)

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-md mx-auto text-center">
          <div className="text-8xl mb-6">🛒</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-3">
            Keranjang masih kosong
          </h1>
          <p className="text-slate-500 mb-8">
            Belum ada produk di keranjangmu. Yuk, mulai belanja dan temukan
            produk favorit!
          </p>
          <Link to="/products">
            <Button size="lg">Mulai Belanja</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Keranjang Belanja</h1>
          <p className="text-slate-500 text-sm mt-1">{totalItems()} item dalam keranjang</p>
        </div>
        <button
          onClick={() => {
            if (window.confirm('Hapus semua item dari keranjang?')) {
              clearCart()
            }
          }}
          className="text-sm text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1.5"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Kosongkan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Item list */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-100 divide-y divide-slate-50 px-6">
            {items.map((item) => (
              <CartItem key={item.product.id} item={item} />
            ))}
          </div>

          {/* Continue shopping */}
          <div className="mt-6">
            <Link to="/products">
              <Button variant="outline" size="sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                Lanjut Belanja
              </Button>
            </Link>
          </div>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 sticky top-24">
            <h2 className="font-semibold text-slate-800 mb-4">Ringkasan Pesanan</h2>
            <CartSummary />
          </div>

          {/* Trust badges */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              { icon: '🔒', label: 'Pembayaran Aman' },
              { icon: '↩️', label: 'Retur Mudah' },
              { icon: '🚚', label: 'Pengiriman Cepat' },
              { icon: '🎁', label: 'Gratis Ongkir' },
            ].map((badge) => (
              <div
                key={badge.label}
                className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2"
              >
                <span className="text-lg">{badge.icon}</span>
                <span className="text-xs text-slate-600 font-medium">{badge.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

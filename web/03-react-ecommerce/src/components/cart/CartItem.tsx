import { CartItem as CartItemType } from '@/types'
import { useCartStore } from '@/store/cartStore'
import { formatPrice } from '@/utils/format'

interface CartItemProps {
  item: CartItemType
}

export function CartItem({ item }: CartItemProps) {
  const removeItem = useCartStore((s) => s.removeItem)
  const updateQuantity = useCartStore((s) => s.updateQuantity)

  const { product, quantity } = item

  return (
    <div className="flex gap-3 py-4 border-b border-slate-100 last:border-0">
      {/* Emoji product image */}
      <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center text-3xl">
        {product.image}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-slate-800 leading-snug line-clamp-2 mb-1">
          {product.name}
        </h4>
        <p className="text-xs text-slate-400 mb-2">{product.category}</p>

        <div className="flex items-center justify-between">
          {/* Quantity controls */}
          <div className="flex items-center gap-1 border border-slate-200 rounded-lg overflow-hidden">
            <button
              onClick={() => updateQuantity(product.id, quantity - 1)}
              className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors text-sm font-medium"
              aria-label="Kurangi jumlah"
            >
              −
            </button>
            <span className="w-8 text-center text-sm font-semibold text-slate-800 tabular-nums">
              {quantity}
            </span>
            <button
              onClick={() => updateQuantity(product.id, quantity + 1)}
              className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors text-sm font-medium"
              aria-label="Tambah jumlah"
            >
              +
            </button>
          </div>

          {/* Subtotal */}
          <span className="text-sm font-semibold text-slate-900">
            {formatPrice(product.price * quantity)}
          </span>
        </div>
      </div>

      {/* Remove button */}
      <button
        onClick={() => removeItem(product.id)}
        className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-slate-300 hover:text-red-500 transition-colors rounded-md hover:bg-red-50"
        aria-label={`Hapus ${product.name} dari keranjang`}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}

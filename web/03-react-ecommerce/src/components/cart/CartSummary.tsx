import { useCartStore } from '@/store/cartStore'
import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/utils/format'

const SHIPPING_THRESHOLD = 500000
const SHIPPING_COST = 25000

interface CartSummaryProps {
  onCheckout?: () => void
}

export function CartSummary({ onCheckout }: CartSummaryProps) {
  const totalPrice = useCartStore((s) => s.totalPrice)
  const totalItems = useCartStore((s) => s.totalItems)

  const subtotal = totalPrice()
  const isFreeShipping = subtotal >= SHIPPING_THRESHOLD
  const shipping = isFreeShipping ? 0 : SHIPPING_COST
  const total = subtotal + shipping

  const handleCheckout = () => {
    if (onCheckout) {
      onCheckout()
    } else {
      alert('Fitur checkout segera hadir! 🚀\n\nIni adalah proyek demo untuk Pare Labs Bootcamp.')
    }
  }

  return (
    <div className="border-t border-slate-100 pt-4 space-y-3">
      {/* Free shipping progress */}
      {!isFreeShipping && (
        <div className="bg-amber-50 rounded-xl p-3">
          <p className="text-xs text-amber-700 mb-1.5 font-medium">
            Tambah <strong>{formatPrice(SHIPPING_THRESHOLD - subtotal)}</strong> lagi untuk gratis ongkir!
          </p>
          <div className="w-full bg-amber-200 rounded-full h-1.5">
            <div
              className="bg-amber-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min((subtotal / SHIPPING_THRESHOLD) * 100, 100)}%` }}
            />
          </div>
        </div>
      )}
      {isFreeShipping && (
        <div className="bg-green-50 rounded-xl p-3">
          <p className="text-xs text-green-700 font-medium flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Selamat! Kamu mendapat gratis ongkir 🎉
          </p>
        </div>
      )}

      {/* Price breakdown */}
      <div className="space-y-2 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Subtotal ({totalItems()} item)</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Ongkos kirim</span>
          <span className={isFreeShipping ? 'text-green-600 font-medium' : ''}>
            {isFreeShipping ? 'Gratis' : formatPrice(shipping)}
          </span>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-3 flex justify-between font-bold text-slate-900">
        <span>Total</span>
        <span className="text-blue-600">{formatPrice(total)}</span>
      </div>

      <Button
        variant="primary"
        size="lg"
        fullWidth
        onClick={handleCheckout}
        className="mt-2"
      >
        Lanjut ke Pembayaran
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </Button>
    </div>
  )
}

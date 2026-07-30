import { Product } from '@/types'
import { ProductCard } from './ProductCard'
import { ProductSkeletonGrid } from './ProductSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'

interface ProductGridProps {
  products: Product[]
  isLoading?: boolean
  onReset?: () => void
}

export function ProductGrid({ products, isLoading = false, onReset }: ProductGridProps) {
  if (isLoading) {
    return <ProductSkeletonGrid count={6} />
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon="📭"
        title="Produk tidak ditemukan"
        description="Coba ubah kata kunci pencarian atau filter kategori untuk melihat lebih banyak produk."
        actionLabel={onReset ? 'Reset Filter' : undefined}
        onAction={onReset}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}

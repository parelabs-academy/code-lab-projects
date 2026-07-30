export function ProductSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
      {/* Image placeholder */}
      <div className="h-52 bg-slate-200" />

      <div className="p-4 space-y-3">
        {/* Badge + category */}
        <div className="flex gap-2">
          <div className="h-5 w-20 bg-slate-200 rounded-full" />
        </div>

        {/* Name */}
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 rounded w-3/4" />
          <div className="h-4 bg-slate-200 rounded w-1/2" />
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="h-4 w-24 bg-slate-200 rounded" />
          <div className="h-4 w-16 bg-slate-200 rounded" />
        </div>

        {/* Price */}
        <div className="flex items-center gap-2">
          <div className="h-6 w-32 bg-slate-200 rounded" />
          <div className="h-4 w-24 bg-slate-100 rounded" />
        </div>

        {/* Button */}
        <div className="h-10 bg-slate-200 rounded-xl" />
      </div>
    </div>
  )
}

export function ProductSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  )
}

import { useState, useEffect, useMemo } from 'react'
import { products } from '@/data/products'
import { Category, FilterState, Product, SortOption } from '@/types'

const DEFAULT_FILTER: FilterState = {
  categories: [],
  minPrice: 0,
  maxPrice: Infinity,
  search: '',
  sortBy: 'newest',
}

function filterByCategory(productList: Product[], categories: Category[]): Product[] {
  if (categories.length === 0) return productList
  return productList.filter((p) => categories.includes(p.category))
}

function filterBySearch(productList: Product[], search: string): Product[] {
  if (!search.trim()) return productList
  const query = search.toLowerCase()
  return productList.filter(
    (p) =>
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.tags.some((tag) => tag.toLowerCase().includes(query)) ||
      p.category.toLowerCase().includes(query)
  )
}

function filterByPrice(
  productList: Product[],
  minPrice: number,
  maxPrice: number
): Product[] {
  return productList.filter(
    (p) => p.price >= minPrice && p.price <= maxPrice
  )
}

function sortProducts(productList: Product[], sortBy: SortOption): Product[] {
  const sorted = [...productList]
  switch (sortBy) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price)
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating)
    case 'name-asc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'newest':
    default:
      // Maintain original insertion order (newest first is the default array order)
      return sorted
  }
}

interface UseProductsReturn {
  filteredProducts: Product[]
  isLoading: boolean
  totalCount: number
  filter: FilterState
  setFilter: (filter: Partial<FilterState>) => void
  resetFilter: () => void
  toggleCategory: (category: Category) => void
}

export function useProducts(initialFilter?: Partial<FilterState>): UseProductsReturn {
  const [filter, setFilterState] = useState<FilterState>({
    ...DEFAULT_FILTER,
    ...initialFilter,
  })
  const [isLoading, setIsLoading] = useState(true)

  // Simulate async load on mount
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600)
    return () => clearTimeout(timer)
  }, [])

  const filteredProducts = useMemo(() => {
    let result = [...products]
    result = filterByCategory(result, filter.categories)
    result = filterBySearch(result, filter.search)
    result = filterByPrice(result, filter.minPrice, filter.maxPrice)
    result = sortProducts(result, filter.sortBy)
    return result
  }, [filter])

  const setFilter = (partial: Partial<FilterState>) => {
    setFilterState((prev) => ({ ...prev, ...partial }))
  }

  const resetFilter = () => setFilterState(DEFAULT_FILTER)

  const toggleCategory = (category: Category) => {
    setFilterState((prev) => {
      const exists = prev.categories.includes(category)
      return {
        ...prev,
        categories: exists
          ? prev.categories.filter((c) => c !== category)
          : [...prev.categories, category],
      }
    })
  }

  return {
    filteredProducts,
    isLoading,
    totalCount: filteredProducts.length,
    filter,
    setFilter,
    resetFilter,
    toggleCategory,
  }
}

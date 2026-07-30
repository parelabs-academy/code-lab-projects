export enum Category {
  Electronics = 'Electronics',
  Clothing = 'Clothing',
  Books = 'Books',
  Home = 'Home',
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  category: Category
  rating: number
  reviewCount: number
  image: string // emoji used as placeholder
  inStock: boolean
  tags: string[]
  isFeatured?: boolean
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface FilterState {
  categories: Category[]
  minPrice: number
  maxPrice: number
  search: string
  sortBy: SortOption
}

export type SortOption =
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'rating'
  | 'name-asc'

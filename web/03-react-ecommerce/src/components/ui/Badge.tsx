import { HTMLAttributes } from 'react'
import { Category } from '@/types'

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'category'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  category?: Category
}

const categoryColorMap: Record<Category, string> = {
  [Category.Electronics]: 'bg-blue-100 text-blue-700',
  [Category.Clothing]: 'bg-purple-100 text-purple-700',
  [Category.Books]: 'bg-amber-100 text-amber-700',
  [Category.Home]: 'bg-green-100 text-green-700',
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-600',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-700',
  danger: 'bg-red-100 text-red-700',
  category: 'bg-blue-100 text-blue-700',
}

export function Badge({
  variant = 'default',
  category,
  className = '',
  children,
  ...props
}: BadgeProps) {
  const colorClass = category
    ? categoryColorMap[category]
    : variantClasses[variant]

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}

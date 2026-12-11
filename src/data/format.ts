import type { Product } from '../types'

export const money = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: value % 1 ? 2 : 0 }).format(value)

/** Resize Unsplash photos on the fly so cards never download full-size images. */
export function img(url: string, width = 800) {
  if (!url.includes('images.unsplash.com')) return url
  const u = new URL(url)
  u.searchParams.set('w', String(width))
  u.searchParams.set('q', width > 1200 ? '82' : '75')
  return u.toString()
}

/** Can this product be bought right now? (admin switch + stock count) */
export const isAvailable = (p: Pick<Product, 'stock' | 'out_of_stock'>) => !p.out_of_stock && p.stock > 0

/** Whole-number discount when a product is on sale (compare_price = original price), else 0. */
export const discountPercent = (p: Pick<Product, 'price' | 'compare_price'>) =>
  p.compare_price && p.compare_price > p.price ? Math.round((1 - p.price / p.compare_price) * 100) : 0

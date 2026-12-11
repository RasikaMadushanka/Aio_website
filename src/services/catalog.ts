import catalog from '../data/catalog.json'
import type { Collection, Product, ProductFilters } from '../types'
import { api, ApiError } from './api'

/**
 * Catalog service. Talks to the Laravel API and quietly falls back to the bundled
 * sample catalog when the backend is offline, so the storefront always renders.
 */

const localProducts = catalog.products as unknown as Product[]
const localCollections = catalog.collections as Collection[]

function filterLocal(filters: ProductFilters): Product[] {
  const search = filters.search?.toLowerCase().trim()
  const collectionId = localCollections.find((c) => c.slug === filters.collection)?.id

  const list = localProducts.filter((p) => {
    if (filters.category && p.category !== filters.category) return false
    if (filters.gender === 'kids' && p.gender !== 'kids') return false
    if (filters.gender && filters.gender !== 'kids' && p.gender !== filters.gender && p.gender !== 'unisex') return false
    if (filters.badge && p.badge !== filters.badge) return false
    if (filters.featured && !p.is_featured) return false
    if (filters.collection && p.collection_id !== collectionId) return false
    if (search && !`${p.name} ${p.description} ${p.category}`.toLowerCase().includes(search)) return false
    return true
  })

  const sorted = [...list]
  switch (filters.sort) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price)
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating)
    default:
      return sorted.sort((a, b) => b.id - a.id)
  }
}

async function withFallback<T>(remote: () => Promise<T>, local: () => T): Promise<T> {
  try {
    return await remote()
  } catch (err) {
    if (err instanceof ApiError && !err.isNetwork) throw err
    return local()
  }
}

// Several home sections ask for the same list; share one request for a short while.
const cache = new Map<string, { at: number; promise: Promise<Product[]> }>()
const TTL = 30_000

export function fetchProducts(filters: ProductFilters = {}) {
  const key = JSON.stringify(filters)
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.promise

  const promise = withFallback(
    async () => (await api<{ data: Product[] }>('/products', { query: { ...filters } })).data,
    () => filterLocal(filters),
  )
  cache.set(key, { at: Date.now(), promise })
  promise.catch(() => cache.delete(key))
  return promise
}

export const clearCatalogCache = () => cache.clear()

export function fetchProduct(slug: string) {
  return withFallback(
    async () => (await api<{ data: Product }>(`/products/${slug}`)).data,
    () => {
      const product = localProducts.find((p) => p.slug === slug)
      if (!product) throw new ApiError(404, 'Product not found.')
      return product
    },
  )
}

export function fetchCollections() {
  return withFallback(
    async () => (await api<{ data: Collection[] }>('/collections')).data,
    () =>
      localCollections.map((c) => ({
        ...c,
        products_count: localProducts.filter((p) => p.collection_id === c.id).length,
      })),
  )
}

export async function subscribeNewsletter(email: string) {
  return withFallback(
    () => api<{ message: string }>('/newsletter', { method: 'POST', body: { email } }),
    () => ({ message: 'You are on the list.' }),
  )
}

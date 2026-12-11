/** Category slug — categories are managed in Admin → Categories. */
export type Category = string
/** Product audience. Unisex items appear under both Men and Women. */
export type Gender = 'men' | 'women' | 'kids' | 'unisex'
/** Shop departments a category can be shown in. */
export type Section = 'men' | 'women' | 'kids'

export interface CategoryInfo {
  id: number
  name: string
  slug: string
  sections: Section[]
  image: string | null
  sort_order: number
  is_active: boolean
  products_count?: number
}
export type Badge = 'new' | 'sale' | 'limited' | null
/**
 * Which 3D model the viewer loads: the built-in key 'shirt',
 * a URL to any .glb/.gltf, or `null` for the photography ring only.
 */
export type ModelKey = string | null

export interface ProductColor {
  name: string
  hex: string
}

export interface Collection {
  id: number
  name: string
  slug: string
  tagline: string | null
  description: string | null
  image: string | null
  is_active?: boolean
  products_count?: number
}

export interface Product {
  id: number
  collection_id: number | null
  collection?: Pick<Collection, 'id' | 'name' | 'slug'> | null
  name: string
  slug: string
  description: string | null
  materials: string | null
  category: Category
  gender: Gender
  price: number
  compare_price: number | null
  rating: number
  reviews_count: number
  stock: number
  /** Manually switched off by an admin, regardless of the stock count. */
  out_of_stock?: boolean
  badge: Badge
  images: string[]
  colors: ProductColor[]
  sizes: string[]
  model: ModelKey
  is_featured: boolean
  is_active?: boolean
}

export interface ProductFilters {
  category?: Category | ''
  gender?: Gender | ''
  collection?: string
  search?: string
  badge?: string
  featured?: boolean
  sort?: 'newest' | 'price-asc' | 'price-desc' | 'rating'
}

export interface CartItem {
  key: string
  productId: number
  slug: string
  name: string
  image: string
  price: number
  color: string
  size: string
  quantity: number
  stock: number
}

export type Role = 'admin' | 'customer'

export interface User {
  id: number
  name: string
  email: string
  phone?: string | null
  address?: string | null
  role: Role
  created_at?: string
  orders_count?: number
  orders_sum_total?: number | null
}

/** Fulfilment pipeline: placed → processing → packing → delivering → handed over (or cancelled). */
export type OrderStatus = 'pending' | 'processing' | 'packing' | 'delivering' | 'handed_over' | 'cancelled'

export interface OrderEvent {
  id: number
  status: OrderStatus
  note: string | null
  created_at: string
}

export interface District {
  id: number
  name: string
  province: string
  shipping_fee: number
  delivery_days: number
  is_active?: boolean
}

export interface StoreSettings {
  store_name: string
  logo_url: string | null
  free_shipping_from: number
  footer_tagline: string | null
  support_hours: string | null
  contact_email: string | null
  contact_phone: string | null
  contact_whatsapp: string | null
  contact_address: string | null
  social_instagram: string | null
  social_facebook: string | null
  social_tiktok: string | null
  social_youtube: string | null
}

/** user_id null = announcement for everyone; otherwise a private order update. */
export interface StoreNotification {
  id: number
  user_id: number | null
  order_id: number | null
  type: 'announcement' | 'order'
  title: string
  body: string | null
  link: string | null
  read_at: string | null
  created_at: string
}

export interface OrderItem {
  id: number
  product_id: number | null
  name: string
  image: string | null
  size: string | null
  color: string | null
  price: number
  quantity: number
}

export interface Order {
  id: number
  number: string
  customer_name: string
  customer_email: string
  customer_phone: string | null
  shipping_address: string
  city: string
  district: string | null
  payment_method: 'cod' | 'card'
  subtotal: number
  shipping: number
  total: number
  status: OrderStatus
  notes: string | null
  created_at: string
  items?: OrderItem[]
  items_count?: number
  events?: OrderEvent[]
  /** Placed while signed in — the customer can receive notifications. */
  has_account?: boolean
  courier?: string | null
  tracking_number?: string | null
  expected_delivery?: string | null
  received_by?: string | null
  handed_over_at?: string | null
}

export interface CheckoutPayload {
  customer_name: string
  customer_email: string
  customer_phone: string
  shipping_address: string
  city: string
  district_id: number | ''
  payment_method: 'cod' | 'card'
  notes?: string
  items: { product_id: number; quantity: number; size: string; color: string }[]
}

export interface DashboardData {
  stats: {
    revenue: number
    orders: number
    pending_orders: number
    customers: number
    products: number
    low_stock: number
    subscribers: number
  }
  revenue_by_day: { date: string; revenue: number }[]
  top_products: { name: string; image: string | null; sold: number; revenue: number }[]
  recent_orders: Order[]
}

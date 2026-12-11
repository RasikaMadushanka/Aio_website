import type { CategoryInfo, Collection, DashboardData, District, Order, OrderStatus, Product, StoreNotification, StoreSettings, User } from '../types'
import { api } from './api'

const auth = 'admin' as const

export type ProductInput = Omit<Product, 'id' | 'slug' | 'collection'>
export type CategoryInput = Pick<CategoryInfo, 'name' | 'sections' | 'sort_order' | 'is_active'> & { slug?: string; image?: string | null }
export type CollectionInput = Pick<Collection, 'name' | 'tagline' | 'description' | 'image' | 'is_active'>

export const adminApi = {
  dashboard: () => api<DashboardData>('/admin/dashboard', { auth }),

  products: async (search?: string) => (await api<{ data: Product[] }>('/admin/products', { auth, query: { search } })).data,
  product: async (id: number) => (await api<{ data: Product }>(`/admin/products/${id}`, { auth })).data,
  createProduct: async (body: ProductInput) =>
    (await api<{ data: Product }>('/admin/products', { method: 'POST', body, auth })).data,
  updateProduct: async (id: number, body: ProductInput) =>
    (await api<{ data: Product }>(`/admin/products/${id}`, { method: 'PUT', body, auth })).data,
  setStockStatus: async (id: number, out_of_stock: boolean) =>
    (await api<{ data: Product }>(`/admin/products/${id}/stock-status`, { method: 'PATCH', body: { out_of_stock }, auth })).data,
  deleteProduct: (id: number) => api(`/admin/products/${id}`, { method: 'DELETE', auth }),

  categories: async () => (await api<{ data: CategoryInfo[] }>('/admin/categories', { auth })).data,
  createCategory: async (body: CategoryInput) =>
    (await api<{ data: CategoryInfo }>('/admin/categories', { method: 'POST', body, auth })).data,
  updateCategory: async (id: number, body: CategoryInput) =>
    (await api<{ data: CategoryInfo }>(`/admin/categories/${id}`, { method: 'PUT', body, auth })).data,
  deleteCategory: (id: number) => api(`/admin/categories/${id}`, { method: 'DELETE', auth }),

  collections: async () => (await api<{ data: Collection[] }>('/admin/collections', { auth })).data,
  createCollection: async (body: CollectionInput) =>
    (await api<{ data: Collection }>('/admin/collections', { method: 'POST', body, auth })).data,
  updateCollection: async (id: number, body: CollectionInput) =>
    (await api<{ data: Collection }>(`/admin/collections/${id}`, { method: 'PUT', body, auth })).data,
  deleteCollection: (id: number) => api(`/admin/collections/${id}`, { method: 'DELETE', auth }),

  orders: async (query: { status?: string; search?: string } = {}) =>
    (await api<{ data: Order[] }>('/admin/orders', { auth, query })).data,
  order: async (id: number) => (await api<{ data: Order }>(`/admin/orders/${id}`, { auth })).data,
  updateDelivery: async (id: number, body: Pick<Order, 'courier' | 'tracking_number' | 'expected_delivery' | 'received_by' | 'handed_over_at'>) =>
    (await api<{ data: Order }>(`/admin/orders/${id}/delivery`, { method: 'PATCH', body, auth })).data,
  updateOrderStatus: async (id: number, status: OrderStatus, note?: string) =>
    (await api<{ data: Order }>(`/admin/orders/${id}`, { method: 'PATCH', body: { status, note: note || null }, auth })).data,

  notifications: async () => (await api<{ data: StoreNotification[]; order_updates_sent: number }>('/admin/notifications', { auth })),
  createNotification: async (body: { title: string; body?: string; link?: string }) =>
    (await api<{ data: StoreNotification }>('/admin/notifications', { method: 'POST', body, auth })).data,
  deleteNotification: (id: number) => api(`/admin/notifications/${id}`, { method: 'DELETE', auth }),
  notifyOrderCustomer: (orderId: number, message: string) =>
    api(`/admin/orders/${orderId}/notify`, { method: 'POST', body: { message }, auth }),

  admins: async () => (await api<{ data: User[] }>('/admin/admins', { auth })).data,
  createAdmin: async (body: { name: string; email: string; password: string; password_confirmation: string }) =>
    (await api<{ data: User }>('/admin/admins', { method: 'POST', body, auth })).data,
  deleteAdmin: (id: number) => api(`/admin/admins/${id}`, { method: 'DELETE', auth }),

  settings: async () => (await api<{ data: StoreSettings }>('/admin/settings', { auth })).data,
  /** Saves only the fields passed. Multipart so a logo file can ride along. */
  updateSettings: async (body: Partial<Omit<StoreSettings, 'logo_url'>> & { logo?: File | null; remove_logo?: boolean }) => {
    const form = new FormData()
    for (const [k, v] of Object.entries(body)) {
      if (k === 'logo' || k === 'remove_logo' || v === undefined) continue
      form.append(k, v === null ? '' : String(v))
    }
    if (body.logo) form.append('logo', body.logo)
    if (body.remove_logo) form.append('remove_logo', '1')
    return (await api<{ data: StoreSettings }>('/admin/settings', { method: 'POST', body: form, auth })).data
  },

  districts: async () => (await api<{ data: District[] }>('/admin/districts', { auth })).data,
  updateDistricts: async (districts: District[]) =>
    (
      await api<{ data: District[] }>('/admin/districts', {
        method: 'PUT',
        body: { districts: districts.map(({ id, shipping_fee, delivery_days, is_active }) => ({ id, shipping_fee, delivery_days, is_active })) },
        auth,
      })
    ).data,

  customers: async () => (await api<{ data: User[] }>('/admin/customers', { auth })).data,
  subscribers: async () =>
    (await api<{ data: { id: number; email: string; created_at: string }[] }>('/admin/subscribers', { auth })).data,

  upload: async (file: File) => {
    const body = new FormData()
    body.append('file', file)
    return (await api<{ url: string }>('/admin/uploads', { method: 'POST', body, auth })).url
  },
}

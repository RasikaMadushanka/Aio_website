import type { CheckoutPayload, District, Order } from '../types'
import { api } from './api'

/** Shipping for a basket: the district's fee, free above the shop threshold (0 = never free). */
export function shippingFor(subtotal: number, district: District | null | undefined, freeFrom: number) {
  if (subtotal === 0 || !district) return 0
  return freeFrom > 0 && subtotal >= freeFrom ? 0 : district.shipping_fee
}

export async function placeOrder(payload: CheckoutPayload) {
  return (await api<{ data: Order }>('/orders', { method: 'POST', body: payload, auth: 'customer' })).data
}

export async function trackOrder(number: string, email: string) {
  return (await api<{ data: Order }>('/orders/track', { method: 'POST', body: { number, email } })).data
}

export async function myOrder(number: string) {
  return (await api<{ data: Order }>(`/my/orders/${number}`, { auth: 'customer' })).data
}

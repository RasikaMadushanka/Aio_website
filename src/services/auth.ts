import type { Order, User } from '../types'
import { api, setToken, type AuthScope } from './api'

interface AuthResponse {
  user: User
  token: string
}

export async function login(email: string, password: string) {
  const res = await api<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } })
  setToken('customer', res.token)
  return res.user
}

export async function register(name: string, email: string, password: string, password_confirmation: string) {
  const res = await api<AuthResponse>('/auth/register', {
    method: 'POST',
    body: { name, email, password, password_confirmation },
  })
  setToken('customer', res.token)
  return res.user
}

export async function adminLogin(email: string, password: string) {
  const res = await api<AuthResponse>('/auth/admin-login', { method: 'POST', body: { email, password } })
  setToken('admin', res.token)
  return res.user
}

export async function me(scope: AuthScope) {
  return (await api<{ user: User }>('/auth/me', { auth: scope })).user
}

export async function logout(scope: AuthScope) {
  try {
    await api('/auth/logout', { method: 'POST', auth: scope })
  } finally {
    setToken(scope, null)
  }
}

export async function myOrders() {
  return (await api<{ data: Order[] }>('/my/orders', { auth: 'customer' })).data
}

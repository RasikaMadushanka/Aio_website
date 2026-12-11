import { create } from 'zustand'
import { getToken, type AuthScope } from '../services/api'
import * as authService from '../services/auth'
import type { User } from '../types'

interface AuthState {
  user: User | null
  ready: boolean
  /** Restore the session from the stored token. */
  bootstrap: () => Promise<void>
  setUser: (user: User | null) => void
  logout: () => Promise<void>
}

/** One store per role, so a customer session and an admin session never mix. */
function createAuthStore(scope: AuthScope) {
  return create<AuthState>()((set) => ({
    user: null,
    ready: false,
    bootstrap: async () => {
      if (!getToken(scope)) return set({ ready: true })
      try {
        const user = await authService.me(scope)
        set({ user: scope === 'admin' && user.role !== 'admin' ? null : user, ready: true })
      } catch {
        set({ user: null, ready: true })
      }
    },
    setUser: (user) => set({ user, ready: true }),
    logout: async () => {
      await authService.logout(scope).catch(() => undefined)
      set({ user: null })
    },
  }))
}

export const useCustomerAuth = createAuthStore('customer')
export const useAdminAuth = createAuthStore('admin')

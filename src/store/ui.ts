import { create } from 'zustand'
import type { Product } from '../types'

interface Toast {
  id: number
  message: string
}

interface UiState {
  /** Hero 3D model finished loading. */
  heroReady: boolean
  /** Intro loader has lifted — entrance animations may start. */
  introDone: boolean
  setHeroReady: () => void
  setIntroDone: () => void
  cartOpen: boolean
  searchOpen: boolean
  menuOpen: boolean
  quickView: Product | null
  toasts: Toast[]
  setCartOpen: (open: boolean) => void
  setSearchOpen: (open: boolean) => void
  setMenuOpen: (open: boolean) => void
  setQuickView: (product: Product | null) => void
  toast: (message: string) => void
}

let toastId = 0

export const useUi = create<UiState>()((set) => ({
  heroReady: false,
  introDone: false,
  setHeroReady: () => set({ heroReady: true }),
  setIntroDone: () => set({ introDone: true }),
  cartOpen: false,
  searchOpen: false,
  menuOpen: false,
  quickView: null,
  toasts: [],
  setCartOpen: (cartOpen) => set({ cartOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setQuickView: (quickView) => set({ quickView }),
  toast: (message) => {
    const id = ++toastId
    set((s) => ({ toasts: [...s.toasts, { id, message }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 2800)
  },
}))

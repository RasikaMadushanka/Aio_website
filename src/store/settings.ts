import { create } from 'zustand'
import { api } from '../services/api'
import catalog from '../data/catalog.json'
import type { CategoryInfo, District, StoreSettings } from '../types'

const DEFAULTS: StoreSettings = {
  store_name: 'aio clothing',
  logo_url: null,
  free_shipping_from: 150,
  footer_tagline: 'Garments made slowly,\nfor lives lived fully.',
  support_hours: 'Customer support is open Monday to Saturday, 9am – 7pm.',
  contact_email: 'care@aioclothing.com',
  contact_phone: '+94 11 234 5678',
  contact_whatsapp: null,
  contact_address: 'Colombo, Sri Lanka',
  social_instagram: null,
  social_facebook: null,
  social_tiktok: null,
  social_youtube: null,
}

interface SettingsState extends StoreSettings {
  districts: District[]
  categories: CategoryInfo[]
  loaded: boolean
  reloadCategories: () => Promise<void>
  load: () => Promise<void>
  apply: (s: StoreSettings) => void
}

/** Branding + delivery pricing, loaded once from the API and shared by both the shop and admin. */
export const useSettings = create<SettingsState>()((set, get) => ({
  ...DEFAULTS,
  districts: [],
  // Bundled defaults until the API answers (and if it is offline).
  categories: catalog.categories as CategoryInfo[],
  loaded: false,
  reloadCategories: async () => {
    try {
      set({ categories: (await api<{ data: CategoryInfo[] }>('/categories')).data })
    } catch {
      /* keep current list */
    }
  },
  load: async () => {
    if (get().loaded) return
    try {
      const [settings, districts] = await Promise.all([
        api<{ data: StoreSettings }>('/settings'),
        api<{ data: District[] }>('/districts'),
      ])
      get().apply(settings.data)
      set({ districts: districts.data, loaded: true })
      await get().reloadCategories()
    } catch {
      set({ loaded: true }) // API offline: keep defaults
    }
  },
  apply: (s) => {
    set({ ...s, free_shipping_from: Number(s.free_shipping_from) })
    updateFavicon(s.logo_url)
    document.title = `${s.store_name} — Luxury Streetwear`
  },
}))

function updateFavicon(url: string | null) {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (link) link.href = url ?? '/favicon.svg'
}

/** Display name for a category slug (falls back to a readable version of the slug). */
export function categoryName(slug: string) {
  const found = useSettings.getState().categories.find((c) => c.slug === slug)
  return found?.name ?? slug.replace(/[-_]/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())
}

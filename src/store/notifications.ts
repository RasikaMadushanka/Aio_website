import { create } from 'zustand'
import { api, getToken } from '../services/api'
import type { StoreNotification } from '../types'

const SEEN_KEY = 'aio.seen-announcements'

/** Announcements are for everyone, so "read" is remembered per device. */
function seenAnnouncements(): number[] {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]')
  } catch {
    return []
  }
}

function rememberSeen(ids: number[]) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set([...seenAnnouncements(), ...ids])].slice(-200)))
  } catch {
    /* storage unavailable */
  }
}

export const isUnread = (n: StoreNotification, seen = seenAnnouncements()) =>
  n.type === 'order' ? !n.read_at : !seen.includes(n.id)

interface NotificationsState {
  items: StoreNotification[]
  unread: number
  load: () => Promise<void>
  markAllRead: () => Promise<void>
}

export const useNotifications = create<NotificationsState>()((set, get) => ({
  items: [],
  unread: 0,
  load: async () => {
    try {
      // The customer token (if any) adds their own order updates to the announcements.
      const items = (await api<{ data: StoreNotification[] }>('/notifications', { auth: 'customer' })).data
      const seen = seenAnnouncements()
      set({ items, unread: items.filter((n) => isUnread(n, seen)).length })
    } catch {
      /* offline: keep what we have */
    }
  },
  markAllRead: async () => {
    const { items } = get()
    rememberSeen(items.filter((n) => n.type === 'announcement').map((n) => n.id))
    const now = new Date().toISOString()
    set({ items: items.map((n) => (n.type === 'order' && !n.read_at ? { ...n, read_at: now } : n)), unread: 0 })
    if (getToken('customer') && items.some((n) => n.type === 'order' && !n.read_at)) {
      await api('/notifications/read', { method: 'POST', body: {}, auth: 'customer' }).catch(() => undefined)
    }
  },
}))

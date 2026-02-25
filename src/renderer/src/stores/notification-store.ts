import { create } from 'zustand'

export interface AppNotification {
  id: string
  title: string
  body: string
  type: 'info' | 'warning' | 'error' | 'heartbeat'
  timestamp: number
  read: boolean
}

interface NotificationStore {
  notifications: AppNotification[]
  unreadCount: number
  addNotification: (n: AppNotification) => void
  markRead: (id: string) => void
  markAllRead: () => void
  clear: () => void
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  unreadCount: 0,

  addNotification: (n) =>
    set((state) => ({
      notifications: [n, ...state.notifications].slice(0, 100),
      unreadCount: state.unreadCount + 1
    })),

  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1)
    })),

  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0
    })),

  clear: () => set({ notifications: [], unreadCount: 0 })
}))

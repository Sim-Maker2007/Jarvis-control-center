import { create } from 'zustand'
import { WIDGET_DEFAULTS } from '../lib/constants'

export type WidgetType =
  | 'chat'
  | 'preview'
  | 'system-monitor'
  | 'calendar-clock'
  | 'quick-actions'
  | 'file-manager'
  | 'search'
  | 'notifications'
  | 'connection-status'

export interface WidgetLayout {
  i: string
  x: number
  y: number
  w: number
  h: number
  minW?: number
  minH?: number
}

interface WidgetStore {
  visibleWidgets: Set<WidgetType>
  layouts: WidgetLayout[]
  toggleWidget: (type: WidgetType) => void
  setLayouts: (layouts: WidgetLayout[]) => void
  resetToDefault: () => void
}

const defaultVisible = new Set<WidgetType>([
  'chat',
  'system-monitor',
  'calendar-clock',
  'quick-actions',
  'connection-status',
  'notifications',
  'search'
])

function getDefaultLayouts(): WidgetLayout[] {
  return Object.entries(WIDGET_DEFAULTS).map(([key, val]) => ({
    i: key,
    ...val
  }))
}

export const useWidgetStore = create<WidgetStore>((set) => ({
  visibleWidgets: defaultVisible,
  layouts: getDefaultLayouts(),

  toggleWidget: (type) =>
    set((state) => {
      const next = new Set(state.visibleWidgets)
      if (next.has(type)) {
        next.delete(type)
      } else {
        next.add(type)
      }
      return { visibleWidgets: next }
    }),

  setLayouts: (layouts) => set({ layouts }),

  resetToDefault: () =>
    set({ visibleWidgets: defaultVisible, layouts: getDefaultLayouts() })
}))

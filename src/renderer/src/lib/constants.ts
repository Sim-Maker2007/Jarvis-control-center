export const COLORS = {
  cyan: '#00e5ff',
  cyanDim: '#006680',
  amber: '#ff9100',
  amberDim: '#804800',
  green: '#00e676',
  red: '#ff1744',
  bg: '#0a0a0f',
  bgLight: '#0f1018',
  text: '#b0bec5',
  textBright: '#eceff1',
  textDim: '#546e7a'
} as const

export const DEFAULT_SESSION_ID = 'default'

export const WIDGET_DEFAULTS = {
  chat: { x: 0, y: 0, w: 5, h: 12, minW: 3, minH: 6 },
  preview: { x: 5, y: 0, w: 4, h: 6, minW: 3, minH: 4 },
  'system-monitor': { x: 9, y: 0, w: 3, h: 6, minW: 2, minH: 4 },
  'calendar-clock': { x: 9, y: 6, w: 3, h: 3, minW: 2, minH: 2 },
  'quick-actions': { x: 5, y: 6, w: 2, h: 3, minW: 2, minH: 2 },
  'file-manager': { x: 7, y: 6, w: 2, h: 3, minW: 2, minH: 3 },
  search: { x: 5, y: 9, w: 4, h: 2, minW: 3, minH: 1 },
  notifications: { x: 9, y: 9, w: 3, h: 3, minW: 2, minH: 2 },
  'connection-status': { x: 0, y: 12, w: 3, h: 2, minW: 2, minH: 1 }
} as const

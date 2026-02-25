import { contextBridge, ipcRenderer } from 'electron'

export interface JarvisAPI {
  // Chat
  sendMessage: (text: string, sessionId: string, attachments?: unknown[]) => Promise<unknown>
  getHistory: (sessionId: string, limit: number, before?: number) => Promise<unknown[]>
  abortResponse: () => Promise<void>
  getSessions: () => Promise<unknown[]>
  createSession: (id: string, title: string) => Promise<void>

  // Real-time events
  onChatEvent: (cb: (event: unknown) => void) => () => void
  onConnectionStatus: (cb: (status: unknown) => void) => () => void
  onSystemMetrics: (cb: (metrics: unknown) => void) => () => void
  onNotification: (cb: (notification: unknown) => void) => () => void

  // Connection
  getConnectionStatus: () => Promise<unknown>
  connect: () => Promise<{ ok: boolean; error?: string }>
  disconnect: () => Promise<{ ok: boolean }>
  testConnection: () => Promise<boolean>

  // Settings
  getSettings: () => Promise<unknown>
  updateSettings: (patch: Record<string, unknown>) => Promise<unknown>

  // Widget layout
  getWidgetLayout: () => Promise<unknown>
  saveWidgetLayout: (layout: unknown) => Promise<unknown>

  // System
  getSystemMetricsSnapshot: () => Promise<unknown>

  // Files
  openFile: (path: string) => Promise<void>
  listDirectory: (path: string) => Promise<unknown[]>
  selectFile: () => Promise<string | null>
  selectImage: () => Promise<unknown | null>

  // Actions
  executeAction: (command: string) => Promise<{ ok: boolean; error?: string }>
  openSearch: (url: string) => Promise<void>

  // Window controls
  minimizeWindow: () => void
  maximizeWindow: () => void
  closeWindow: () => void
}

const api: JarvisAPI = {
  // Chat
  sendMessage: (text, sessionId, attachments?) =>
    ipcRenderer.invoke('chat:send', text, sessionId, attachments),
  getHistory: (sessionId, limit, before?) =>
    ipcRenderer.invoke('chat:history', sessionId, limit, before),
  abortResponse: () => ipcRenderer.invoke('chat:abort'),
  getSessions: () => ipcRenderer.invoke('chat:sessions'),
  createSession: (id, title) => ipcRenderer.invoke('chat:create-session', id, title),

  // Real-time events
  onChatEvent: (cb) => {
    const listener = (_: unknown, event: unknown): void => cb(event)
    ipcRenderer.on('chat:event', listener as never)
    return () => ipcRenderer.removeListener('chat:event', listener as never)
  },
  onConnectionStatus: (cb) => {
    const listener = (_: unknown, status: unknown): void => cb(status)
    ipcRenderer.on('connection:status', listener as never)
    return () => ipcRenderer.removeListener('connection:status', listener as never)
  },
  onSystemMetrics: (cb) => {
    const listener = (_: unknown, metrics: unknown): void => cb(metrics)
    ipcRenderer.on('system:metrics', listener as never)
    return () => ipcRenderer.removeListener('system:metrics', listener as never)
  },
  onNotification: (cb) => {
    const listener = (_: unknown, notification: unknown): void => cb(notification)
    ipcRenderer.on('openclaw:notification', listener as never)
    return () => ipcRenderer.removeListener('openclaw:notification', listener as never)
  },

  // Connection
  getConnectionStatus: () => ipcRenderer.invoke('connection:status'),
  connect: () => ipcRenderer.invoke('connection:connect'),
  disconnect: () => ipcRenderer.invoke('connection:disconnect'),
  testConnection: () => ipcRenderer.invoke('connection:test'),

  // Settings
  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (patch) => ipcRenderer.invoke('settings:update', patch),

  // Widget layout
  getWidgetLayout: () => ipcRenderer.invoke('widgets:get-layout'),
  saveWidgetLayout: (layout) => ipcRenderer.invoke('widgets:save-layout', layout),

  // System
  getSystemMetricsSnapshot: () => ipcRenderer.invoke('system:metrics-snapshot'),

  // Files
  openFile: (path) => ipcRenderer.invoke('file:open', path),
  listDirectory: (path) => ipcRenderer.invoke('file:list', path),
  selectFile: () => ipcRenderer.invoke('dialog:open-file'),
  selectImage: () => ipcRenderer.invoke('dialog:open-image'),

  // Actions
  executeAction: (command) => ipcRenderer.invoke('action:execute', command),
  openSearch: (url) => ipcRenderer.invoke('search:open', url),

  // Window controls
  minimizeWindow: () => ipcRenderer.send('window:minimize'),
  maximizeWindow: () => ipcRenderer.send('window:maximize'),
  closeWindow: () => ipcRenderer.send('window:close')
}

contextBridge.exposeInMainWorld('jarvis', api)

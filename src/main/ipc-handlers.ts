import { ipcMain, dialog, shell, BrowserWindow } from 'electron'
import { readFile, readdir, stat } from 'fs/promises'
import { join, extname } from 'path'
import { exec } from 'child_process'
import type { GatewayClient } from './openclaw/gateway-client'
import type { MessageQueue } from './openclaw/message-queue'
import type { ConversationStore } from './persistence/conversation-store'
import type { SettingsStore } from './persistence/settings-store'
import type { SystemMetrics } from './openclaw/types'

let latestMetrics: SystemMetrics | null = null

export function setLatestMetrics(metrics: SystemMetrics): void {
  latestMetrics = metrics
}

export function registerIpcHandlers(
  gatewayClient: GatewayClient,
  messageQueue: MessageQueue,
  conversationStore: ConversationStore,
  settingsStore: SettingsStore
): void {
  // Chat
  ipcMain.handle('chat:send', async (_event, text: string, sessionId: string, attachments?) => {
    return messageQueue.enqueue(text, sessionId, attachments)
  })

  ipcMain.handle('chat:history', async (_event, sessionId: string, limit: number, before?: number) => {
    return conversationStore.getHistory(sessionId, limit, before)
  })

  ipcMain.handle('chat:abort', async () => {
    return gatewayClient.abort()
  })

  ipcMain.handle('chat:sessions', async () => {
    return conversationStore.getAllSessions()
  })

  ipcMain.handle('chat:create-session', async (_event, id: string, title: string) => {
    return conversationStore.createSession(id, title)
  })

  // Connection
  ipcMain.handle('connection:status', () => {
    return gatewayClient.status
  })

  ipcMain.handle('connection:connect', async () => {
    try {
      await gatewayClient.connect()
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Connection failed' }
    }
  })

  ipcMain.handle('connection:disconnect', () => {
    gatewayClient.disconnect()
    return { ok: true }
  })

  ipcMain.handle('connection:test', async () => {
    return gatewayClient.testConnection()
  })

  // Settings
  ipcMain.handle('settings:get', () => {
    return settingsStore.get()
  })

  ipcMain.handle('settings:update', (_event, patch) => {
    return settingsStore.update(patch)
  })

  // Widget layout
  ipcMain.handle('widgets:get-layout', () => {
    return settingsStore.getWidgetLayout()
  })

  ipcMain.handle('widgets:save-layout', (_event, layout) => {
    settingsStore.saveWidgetLayout(layout)
    return { ok: true }
  })

  // System metrics
  ipcMain.handle('system:metrics-snapshot', () => {
    return latestMetrics
  })

  // File operations
  ipcMain.handle('file:open', async (_event, path: string) => {
    await shell.openPath(path)
  })

  ipcMain.handle('file:list', async (_event, dirPath: string) => {
    try {
      const entries = await readdir(dirPath, { withFileTypes: true })
      const files = await Promise.all(
        entries.slice(0, 100).map(async (entry) => {
          const fullPath = join(dirPath, entry.name)
          try {
            const stats = await stat(fullPath)
            return {
              name: entry.name,
              path: fullPath,
              isDirectory: entry.isDirectory(),
              size: stats.size,
              modified: stats.mtimeMs,
              extension: entry.isFile() ? extname(entry.name) : ''
            }
          } catch {
            return {
              name: entry.name,
              path: fullPath,
              isDirectory: entry.isDirectory(),
              size: 0,
              modified: 0,
              extension: ''
            }
          }
        })
      )
      return files
    } catch {
      return []
    }
  })

  ipcMain.handle('dialog:open-file', async () => {
    const window = BrowserWindow.getFocusedWindow()
    if (!window) return null
    const result = await dialog.showOpenDialog(window, {
      properties: ['openFile']
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  ipcMain.handle('dialog:open-image', async () => {
    const window = BrowserWindow.getFocusedWindow()
    if (!window) return null
    const result = await dialog.showOpenDialog(window, {
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'] }]
    })
    if (result.canceled || result.filePaths.length === 0) return null
    const filePath = result.filePaths[0]
    const data = await readFile(filePath)
    const ext = extname(filePath).slice(1)
    const mimeMap: Record<string, string> = {
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      gif: 'image/gif',
      webp: 'image/webp',
      svg: 'image/svg+xml'
    }
    return {
      name: filePath.split('/').pop() || 'image',
      path: filePath,
      mimeType: mimeMap[ext] || 'application/octet-stream',
      data: data.toString('base64'),
      size: data.length
    }
  })

  // Quick actions
  ipcMain.handle('action:execute', (_event, command: string) => {
    return new Promise<{ ok: boolean; error?: string }>((resolve) => {
      exec(command, { timeout: 10000 }, (error) => {
        if (error) {
          resolve({ ok: false, error: error.message })
        } else {
          resolve({ ok: true })
        }
      })
    })
  })

  // Search
  ipcMain.handle('search:open', async (_event, url: string) => {
    await shell.openExternal(url)
  })
}

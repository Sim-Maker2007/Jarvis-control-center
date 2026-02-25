import { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain } from 'electron'
import { join } from 'path'
import { GatewayClient } from './openclaw/gateway-client'
import { MessageQueue } from './openclaw/message-queue'
import { ConversationStore } from './persistence/conversation-store'
import { SettingsStore } from './persistence/settings-store'
import { SystemMonitor } from './system-monitor/metrics'
import { registerIpcHandlers, setLatestMetrics } from './ipc-handlers'
import type { ChatMessage, ConnectionStatus, SystemMetrics, Notification } from './openclaw/types'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let gatewayClient: GatewayClient
let messageQueue: MessageQueue
let conversationStore: ConversationStore
let settingsStore: SettingsStore
let systemMonitor: SystemMonitor

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    minWidth: 1280,
    minHeight: 720,
    frame: false,
    transparent: false,
    backgroundColor: '#0a0a0f',
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false, // needed for better-sqlite3 via preload
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  // Load the renderer
  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // Recover from renderer crashes
  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    console.error('[Main] Renderer process gone:', details.reason)
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.reload()
    }
  })
}

function sendToRenderer(channel: string, data: unknown): void {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, data)
  }
}

function initializeServices(): void {
  // Persistence
  settingsStore = new SettingsStore()
  conversationStore = new ConversationStore()

  const settings = settingsStore.get()

  // Gateway client
  gatewayClient = new GatewayClient({
    url: settings.gatewayUrl,
    token: settings.gatewayToken,
    deviceId: settings.deviceId
  })

  // Message queue
  messageQueue = new MessageQueue(gatewayClient, conversationStore, (event, data) => {
    sendToRenderer(event, data)
  })

  // Gateway events → renderer
  gatewayClient.on('status', (status: ConnectionStatus) => {
    sendToRenderer('connection:status', status)
  })

  gatewayClient.on('chat', (payload: Record<string, unknown>) => {
    // Stream events from gateway
    if (payload.text || payload.content) {
      sendToRenderer('chat:event', {
        type: 'assistant-stream',
        delta: payload.text || payload.content
      })
    }
  })

  gatewayClient.on('agent', (payload: Record<string, unknown>) => {
    if (payload.status === 'done' || payload.status === 'completed') {
      const message: ChatMessage = {
        id: (payload.id as string) || Date.now().toString(),
        sessionId: (payload.sessionId as string) || 'default',
        role: 'assistant',
        content: (payload.text as string) || (payload.content as string) || '',
        status: 'delivered',
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
      conversationStore.saveMessage(message)
      sendToRenderer('chat:event', { type: 'assistant-complete', message })
    }
  })

  gatewayClient.on('notification', (payload: Record<string, unknown>) => {
    const notification: Notification = {
      id: Date.now().toString(),
      title: (payload.title as string) || 'OpenClaw',
      body: (payload.body as string) || (payload.text as string) || '',
      type: 'heartbeat',
      timestamp: Date.now(),
      read: false
    }
    sendToRenderer('openclaw:notification', notification)
  })

  // System monitor
  systemMonitor = new SystemMonitor((metrics: SystemMetrics) => {
    setLatestMetrics(metrics)
    sendToRenderer('system:metrics', metrics)
  })
  systemMonitor.start(2000)

  // Register IPC handlers
  registerIpcHandlers(gatewayClient, messageQueue, conversationStore, settingsStore)

  // Auto-connect if gateway is configured
  if (settings.gatewayUrl && settings.gatewayToken) {
    gatewayClient.connect().catch((err) => {
      console.warn('[Main] Initial connection failed:', err.message)
    })
  }
}

function createTray(): void {
  const icon = nativeImage.createEmpty()
  tray = new Tray(icon)
  tray.setToolTip('Jarvis Control Center')
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Show', click: () => mainWindow?.show() },
      { label: 'Quit', click: () => app.quit() }
    ])
  )
}

app.whenReady().then(() => {
  initializeServices()
  createWindow()
  // createTray() // uncomment when icon is available

  // Window control handlers
  ipcMain.on('window:minimize', () => mainWindow?.minimize())
  ipcMain.on('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow?.maximize()
    }
  })
  ipcMain.on('window:close', () => mainWindow?.close())
})

app.on('window-all-closed', () => {
  systemMonitor?.stop()
  conversationStore?.close()
  gatewayClient?.disconnect()
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow()
  }
})

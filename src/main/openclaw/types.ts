export interface GatewayConfig {
  url: string
  token: string
  deviceId: string
}

export type ConnectionStatus =
  | { status: 'disconnected' }
  | { status: 'connecting'; attempt: number }
  | { status: 'authenticating' }
  | { status: 'connected'; since: number; latency: number }
  | { status: 'reconnecting'; attempt: number; nextRetryMs: number }
  | { status: 'error'; message: string; retryable: boolean }

export interface GatewayFrame {
  type: 'req' | 'res' | 'event'
  id?: string
  method?: string
  params?: Record<string, unknown>
  ok?: boolean
  payload?: Record<string, unknown>
  event?: string
  error?: { code: string; message: string }
}

export interface ChatMessage {
  id: string
  sessionId: string
  role: 'user' | 'assistant' | 'system'
  content: string
  attachments?: Attachment[]
  status: 'pending' | 'sent' | 'delivered' | 'error'
  idempotencyKey?: string
  createdAt: number
  updatedAt: number
}

export interface Attachment {
  type: 'image' | 'file'
  name: string
  mimeType: string
  data: string // base64
  size: number
}

export interface ChatEvent {
  type:
    | 'message-pending'
    | 'message-sent'
    | 'message-error'
    | 'assistant-stream'
    | 'assistant-complete'
    | 'typing'
  id?: string
  message?: ChatMessage
  delta?: string
  error?: string
}

export interface SystemMetrics {
  cpu: { usage: number; cores: number }
  memory: { used: number; total: number; percent: number }
  network: { rx: number; tx: number }
  disk: { used: number; total: number; percent: number }
  timestamp: number
}

export interface AppSettings {
  gatewayUrl: string
  gatewayToken: string
  deviceId: string
  theme: {
    accentColor: string
    fontSize: number
  }
  quickActions: QuickAction[]
  searchEngine: string
}

export interface QuickAction {
  id: string
  name: string
  icon: string
  command: string
}

export interface Notification {
  id: string
  title: string
  body: string
  type: 'info' | 'warning' | 'error' | 'heartbeat'
  timestamp: number
  read: boolean
}

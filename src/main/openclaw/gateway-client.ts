import { EventEmitter } from 'events'
import WebSocket from 'ws'
import { v4 as uuid } from 'uuid'
import { ReconnectManager } from './reconnect-manager'
import type { GatewayConfig, GatewayFrame, ConnectionStatus, Attachment } from './types'

const APP_VERSION = '1.0.0'
const REQUEST_TIMEOUT = 30000
const TICK_TIMEOUT_MULTIPLIER = 2.5

interface PendingRequest {
  resolve: (value: unknown) => void
  reject: (reason: unknown) => void
  timer: ReturnType<typeof setTimeout>
}

export class GatewayClient extends EventEmitter {
  private ws: WebSocket | null = null
  private requestMap = new Map<string, PendingRequest>()
  private reconnectManager = new ReconnectManager()
  private tickWatchTimer: ReturnType<typeof setInterval> | null = null
  private lastTickTime = 0
  private tickIntervalMs = 15000
  private config: GatewayConfig
  private intentionalClose = false
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private _status: ConnectionStatus = { status: 'disconnected' }

  constructor(config: GatewayConfig) {
    super()
    this.config = config
  }

  get status(): ConnectionStatus {
    return this._status
  }

  updateConfig(config: Partial<GatewayConfig>): void {
    this.config = { ...this.config, ...config }
  }

  private setStatus(status: ConnectionStatus): void {
    this._status = status
    this.emit('status', status)
  }

  async connect(): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) return
    this.intentionalClose = false
    this.setStatus({ status: 'connecting', attempt: this.reconnectManager.getAttempt() })

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.config.url)

        const connectTimeout = setTimeout(() => {
          this.ws?.close()
          reject(new Error('Connection timeout'))
        }, 10000)

        this.ws.on('open', () => {
          clearTimeout(connectTimeout)
          this.setStatus({ status: 'authenticating' })
          this.authenticate().then(resolve).catch(reject)
        })

        this.ws.on('message', (data: WebSocket.Data) => {
          try {
            const frame = JSON.parse(data.toString()) as GatewayFrame
            this.handleFrame(frame)
          } catch {
            // ignore malformed frames
          }
        })

        this.ws.on('close', () => {
          this.cleanup()
          if (!this.intentionalClose) {
            this.scheduleReconnect()
          }
        })

        this.ws.on('error', (err) => {
          clearTimeout(connectTimeout)
          this.emit('error', err)
          if (this._status.status === 'connecting') {
            reject(err)
          }
        })
      } catch (err) {
        reject(err)
      }
    })
  }

  private async authenticate(): Promise<void> {
    const response = await this.sendRequest('connect', {
      minProtocol: 3,
      maxProtocol: 3,
      client: {
        id: 'jarvis-control-center',
        displayName: 'Jarvis Control Center',
        version: APP_VERSION,
        platform: 'electron',
        mode: 'operator'
      },
      role: 'operator',
      scopes: ['chat', 'agent', 'presence'],
      auth: { token: this.config.token },
      device: { id: this.config.deviceId }
    })

    const payload = response as Record<string, unknown>
    if (payload?.tickIntervalMs) {
      this.tickIntervalMs = payload.tickIntervalMs as number
    }

    this.reconnectManager.reset()
    this.lastTickTime = Date.now()
    this.startTickWatch()
    this.setStatus({ status: 'connected', since: Date.now(), latency: 0 })
  }

  async sendChat(
    text: string,
    sessionId?: string,
    attachments?: Attachment[]
  ): Promise<unknown> {
    const idempotencyKey = uuid()
    return this.sendRequest('chat.send', {
      idempotencyKey,
      text,
      sessionId,
      attachments: attachments?.map((a) => ({
        type: a.type,
        name: a.name,
        mimeType: a.mimeType,
        data: a.data
      }))
    })
  }

  async getHistory(sessionId?: string, limit = 50): Promise<unknown> {
    return this.sendRequest('chat.history', { sessionId, limit })
  }

  async abort(): Promise<void> {
    await this.sendRequest('chat.abort', {})
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.sendRequest('health', {})
      return true
    } catch {
      return false
    }
  }

  disconnect(): void {
    this.intentionalClose = true
    this.cleanup()
    this.ws?.close()
    this.ws = null
    this.setStatus({ status: 'disconnected' })
  }

  private sendRequest(method: string, params: Record<string, unknown>): Promise<unknown> {
    return new Promise((resolve, reject) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        reject(new Error('Not connected'))
        return
      }

      const id = uuid()
      const timer = setTimeout(() => {
        this.requestMap.delete(id)
        reject(new Error(`Request timeout: ${method}`))
      }, REQUEST_TIMEOUT)

      this.requestMap.set(id, { resolve, reject, timer })

      const frame: GatewayFrame = { type: 'req', id, method, params }
      this.ws.send(JSON.stringify(frame))
    })
  }

  private handleFrame(frame: GatewayFrame): void {
    switch (frame.type) {
      case 'res': {
        const pending = this.requestMap.get(frame.id!)
        if (pending) {
          clearTimeout(pending.timer)
          this.requestMap.delete(frame.id!)
          if (frame.ok) {
            pending.resolve(frame.payload)
          } else {
            pending.reject(new Error(frame.error?.message || 'Request failed'))
          }
        }
        break
      }
      case 'event': {
        switch (frame.event) {
          case 'chat':
            this.emit('chat', frame.payload)
            break
          case 'agent':
            this.emit('agent', frame.payload)
            break
          case 'tick':
            this.lastTickTime = Date.now()
            break
          case 'presence':
            this.emit('presence', frame.payload)
            break
          case 'notification':
            this.emit('notification', frame.payload)
            break
          default:
            this.emit('event', frame)
        }
        break
      }
    }
  }

  private startTickWatch(): void {
    this.stopTickWatch()
    const timeout = this.tickIntervalMs * TICK_TIMEOUT_MULTIPLIER

    this.tickWatchTimer = setInterval(() => {
      const elapsed = Date.now() - this.lastTickTime
      if (elapsed > timeout) {
        console.warn(`[GatewayClient] No tick for ${elapsed}ms, triggering reconnect`)
        this.handleDisconnect('tick-timeout')
      }
    }, this.tickIntervalMs)
  }

  private stopTickWatch(): void {
    if (this.tickWatchTimer) {
      clearInterval(this.tickWatchTimer)
      this.tickWatchTimer = null
    }
  }

  private handleDisconnect(reason: string): void {
    console.warn(`[GatewayClient] Disconnect: ${reason}`)
    this.cleanup()
    this.ws?.close()
    this.ws = null
    if (!this.intentionalClose) {
      this.scheduleReconnect()
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return
    const delay = this.reconnectManager.getNextDelay()
    const attempt = this.reconnectManager.getAttempt()
    this.setStatus({ status: 'reconnecting', attempt, nextRetryMs: delay })

    console.log(`[GatewayClient] Reconnecting in ${delay}ms (attempt ${attempt})`)

    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null
      try {
        await this.connect()
        this.emit('reconnected')
      } catch {
        // connect() failure will trigger another scheduleReconnect via ws.close
      }
    }, delay)
  }

  private cleanup(): void {
    this.stopTickWatch()
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    for (const [id, pending] of this.requestMap) {
      clearTimeout(pending.timer)
      pending.reject(new Error('Connection closed'))
      this.requestMap.delete(id)
    }
  }
}

import { v4 as uuid } from 'uuid'
import type { GatewayClient } from './gateway-client'
import type { ConversationStore } from '../persistence/conversation-store'
import type { Attachment, ChatMessage } from './types'

interface QueuedMessage {
  id: string
  text: string
  sessionId: string
  attachments?: Attachment[]
  idempotencyKey: string
  retries: number
}

export class MessageQueue {
  private queue: QueuedMessage[] = []
  private processing = false
  private gatewayClient: GatewayClient
  private store: ConversationStore
  private onEvent: (event: string, data: unknown) => void

  constructor(
    gatewayClient: GatewayClient,
    store: ConversationStore,
    onEvent: (event: string, data: unknown) => void
  ) {
    this.gatewayClient = gatewayClient
    this.store = store
    this.onEvent = onEvent

    this.gatewayClient.on('reconnected', () => {
      this.resumeProcessing()
    })
  }

  async enqueue(
    text: string,
    sessionId: string,
    attachments?: Attachment[]
  ): Promise<ChatMessage> {
    const id = uuid()
    const idempotencyKey = uuid()
    const now = Date.now()

    const message: ChatMessage = {
      id,
      sessionId,
      role: 'user',
      content: text,
      attachments,
      status: 'pending',
      idempotencyKey,
      createdAt: now,
      updatedAt: now
    }

    // Write-ahead: persist BEFORE sending
    this.store.saveMessage(message)

    // Notify renderer immediately
    this.onEvent('chat:event', { type: 'message-pending', message })

    // Queue for sending
    this.queue.push({
      id,
      text,
      sessionId,
      attachments,
      idempotencyKey,
      retries: 0
    })

    this.processQueue()
    return message
  }

  private async processQueue(): Promise<void> {
    if (this.processing) return
    this.processing = true

    while (this.queue.length > 0) {
      const msg = this.queue[0]

      if (this.gatewayClient.status.status !== 'connected') {
        break // wait for reconnection
      }

      try {
        await this.gatewayClient.sendChat(msg.text, msg.sessionId, msg.attachments)
        this.store.updateMessageStatus(msg.id, 'sent')
        this.onEvent('chat:event', { type: 'message-sent', id: msg.id })
        this.queue.shift()
      } catch (err) {
        const isConnectionError =
          err instanceof Error &&
          (err.message.includes('Not connected') || err.message.includes('Connection closed'))

        if (isConnectionError) {
          break // wait for reconnection
        }

        msg.retries++
        if (msg.retries >= 3) {
          this.store.updateMessageStatus(msg.id, 'error')
          this.onEvent('chat:event', {
            type: 'message-error',
            id: msg.id,
            error: err instanceof Error ? err.message : 'Send failed'
          })
          this.queue.shift()
        } else {
          await this.delay(1000 * msg.retries)
        }
      }
    }

    this.processing = false
  }

  resumeProcessing(): void {
    this.processQueue()
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}

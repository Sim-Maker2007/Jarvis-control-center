import { create } from 'zustand'

export interface ChatMessage {
  id: string
  sessionId: string
  role: 'user' | 'assistant' | 'system'
  content: string
  attachments?: { type: string; name: string; mimeType: string; data: string; size: number }[]
  status: 'pending' | 'sent' | 'delivered' | 'error'
  createdAt: number
  updatedAt: number
}

interface ChatStore {
  messages: ChatMessage[]
  currentSessionId: string
  isStreaming: boolean
  streamingContent: string

  setMessages: (messages: ChatMessage[]) => void
  addMessage: (message: ChatMessage) => void
  updateMessageStatus: (id: string, status: ChatMessage['status']) => void
  setStreaming: (streaming: boolean) => void
  appendStreamDelta: (delta: string) => void
  completeStream: (message: ChatMessage) => void
  resetStream: () => void
  setSessionId: (id: string) => void
}

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  currentSessionId: 'default',
  isStreaming: false,
  streamingContent: '',

  setMessages: (messages) => set({ messages }),

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  updateMessageStatus: (id, status) =>
    set((state) => ({
      messages: state.messages.map((m) => (m.id === id ? { ...m, status } : m))
    })),

  setStreaming: (isStreaming) => set({ isStreaming }),

  appendStreamDelta: (delta) =>
    set((state) => ({
      isStreaming: true,
      streamingContent: state.streamingContent + delta
    })),

  completeStream: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
      isStreaming: false,
      streamingContent: ''
    })),

  resetStream: () => set({ isStreaming: false, streamingContent: '' }),

  setSessionId: (id) => set({ currentSessionId: id })
}))

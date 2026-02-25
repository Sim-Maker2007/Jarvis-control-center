import { create } from 'zustand'

interface ConnectionState {
  status: string
  attempt: number
  since: number | null
  latency: number
  nextRetryMs: number
  errorMessage: string | null
}

interface ConnectionStore {
  connection: ConnectionState
  setConnection: (status: unknown) => void
}

export const useConnectionStore = create<ConnectionStore>((set) => ({
  connection: {
    status: 'disconnected',
    attempt: 0,
    since: null,
    latency: 0,
    nextRetryMs: 0,
    errorMessage: null
  },
  setConnection: (raw) => {
    const s = raw as Record<string, unknown>
    set({
      connection: {
        status: (s.status as string) || 'disconnected',
        attempt: (s.attempt as number) || 0,
        since: (s.since as number) || null,
        latency: (s.latency as number) || 0,
        nextRetryMs: (s.nextRetryMs as number) || 0,
        errorMessage: (s.message as string) || null
      }
    })
  }
}))

import Store from 'electron-store'
import { v4 as uuid } from 'uuid'
import type { AppSettings, QuickAction } from '../openclaw/types'

const defaultQuickActions: QuickAction[] = [
  { id: '1', name: 'Terminal', icon: 'Terminal', command: 'open -a Terminal' },
  { id: '2', name: 'Browser', icon: 'Globe', command: 'open -a "Google Chrome"' },
  { id: '3', name: 'VS Code', icon: 'Code', command: 'open -a "Visual Studio Code"' },
  { id: '4', name: 'Finder', icon: 'FolderOpen', command: 'open ~' }
]

const defaults: AppSettings = {
  gatewayUrl: 'ws://localhost:18789',
  gatewayToken: '',
  deviceId: uuid(),
  theme: {
    accentColor: '#00e5ff',
    fontSize: 14
  },
  quickActions: defaultQuickActions,
  searchEngine: 'https://www.google.com/search?q='
}

export class SettingsStore {
  private store: Store<AppSettings>

  constructor() {
    this.store = new Store<AppSettings>({
      name: 'jarvis-settings',
      defaults
    })
  }

  get(): AppSettings {
    return this.store.store
  }

  update(patch: Partial<AppSettings>): AppSettings {
    for (const [key, value] of Object.entries(patch)) {
      this.store.set(key, value)
    }
    return this.store.store
  }

  getWidgetLayout(): Record<string, unknown> | null {
    return (this.store.get('widgetLayout' as keyof AppSettings) as Record<string, unknown>) || null
  }

  saveWidgetLayout(layout: Record<string, unknown>): void {
    this.store.set('widgetLayout' as keyof AppSettings, layout as never)
  }
}

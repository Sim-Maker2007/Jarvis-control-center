import React, { useState, useEffect } from 'react'
import { X, Save, Wifi, WifiOff, Check, AlertCircle } from 'lucide-react'

interface Settings {
  gatewayUrl: string
  gatewayToken: string
  theme: { accentColor: string; fontSize: number }
  searchEngine: string
}

interface SettingsOverlayProps {
  isOpen: boolean
  onClose: () => void
}

const SettingsOverlay: React.FC<SettingsOverlayProps> = ({ isOpen, onClose }) => {
  const [settings, setSettings] = useState<Settings>({
    gatewayUrl: 'ws://localhost:18789',
    gatewayToken: '',
    theme: { accentColor: '#00e5ff', fontSize: 14 },
    searchEngine: 'https://www.google.com/search?q='
  })
  const [testResult, setTestResult] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (isOpen) {
      window.jarvis.getSettings().then((raw) => {
        setSettings(raw as Settings)
      })
    }
  }, [isOpen])

  const handleSave = async (): Promise<void> => {
    await window.jarvis.updateSettings(settings as unknown as Record<string, unknown>)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleTestConnection = async (): Promise<void> => {
    setTestResult('testing')
    // First save the current URL/token
    await window.jarvis.updateSettings({
      gatewayUrl: settings.gatewayUrl,
      gatewayToken: settings.gatewayToken
    })
    const result = await window.jarvis.connect()
    setTestResult(result.ok ? 'success' : 'failed')
    setTimeout(() => setTestResult('idle'), 3000)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative widget-panel w-[480px] max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="widget-titlebar">
          <span className="flex-1">SETTINGS</span>
          <button onClick={onClose} className="opacity-50 hover:opacity-100 transition-opacity">
            <X size={12} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Gateway Connection */}
          <section>
            <h3 className="text-xs font-hud uppercase tracking-wider text-jarvis-cyan mb-3">
              OpenClaw Gateway
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-hud uppercase tracking-wider text-jarvis-text-dim block mb-1">
                  Gateway URL
                </label>
                <input
                  type="text"
                  value={settings.gatewayUrl}
                  onChange={(e) => setSettings({ ...settings, gatewayUrl: e.target.value })}
                  placeholder="ws://192.168.1.100:18789"
                  className="hud-input w-full"
                />
              </div>

              <div>
                <label className="text-[10px] font-hud uppercase tracking-wider text-jarvis-text-dim block mb-1">
                  Auth Token
                </label>
                <input
                  type="password"
                  value={settings.gatewayToken}
                  onChange={(e) => setSettings({ ...settings, gatewayToken: e.target.value })}
                  placeholder="Your gateway authentication token"
                  className="hud-input w-full"
                />
                <span className="text-[9px] text-jarvis-text-dim mt-1 block">
                  Run: openclaw config get gateway.auth.token
                </span>
              </div>

              <button
                onClick={handleTestConnection}
                disabled={testResult === 'testing'}
                className="glow-btn flex items-center gap-2 w-full justify-center"
              >
                {testResult === 'testing' ? (
                  <>
                    <Wifi size={12} className="animate-pulse" />
                    Testing connection...
                  </>
                ) : testResult === 'success' ? (
                  <>
                    <Check size={12} className="text-jarvis-green" />
                    <span className="text-jarvis-green">Connected!</span>
                  </>
                ) : testResult === 'failed' ? (
                  <>
                    <AlertCircle size={12} className="text-jarvis-red" />
                    <span className="text-jarvis-red">Connection failed</span>
                  </>
                ) : (
                  <>
                    <Wifi size={12} />
                    Test Connection
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Search Engine */}
          <section>
            <h3 className="text-xs font-hud uppercase tracking-wider text-jarvis-cyan mb-3">
              Search
            </h3>
            <div>
              <label className="text-[10px] font-hud uppercase tracking-wider text-jarvis-text-dim block mb-1">
                Search Engine URL
              </label>
              <input
                type="text"
                value={settings.searchEngine}
                onChange={(e) => setSettings({ ...settings, searchEngine: e.target.value })}
                className="hud-input w-full"
              />
            </div>
          </section>

          {/* Theme */}
          <section>
            <h3 className="text-xs font-hud uppercase tracking-wider text-jarvis-cyan mb-3">
              Theme
            </h3>
            <div className="flex gap-4">
              <div>
                <label className="text-[10px] font-hud uppercase tracking-wider text-jarvis-text-dim block mb-1">
                  Font Size
                </label>
                <input
                  type="number"
                  value={settings.theme.fontSize}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      theme: { ...settings.theme, fontSize: Number(e.target.value) }
                    })
                  }
                  min={10}
                  max={24}
                  className="hud-input w-20"
                />
              </div>
            </div>
          </section>

          {/* Save */}
          <button
            onClick={handleSave}
            className="glow-btn w-full flex items-center justify-center gap-2"
          >
            {saved ? (
              <>
                <Check size={12} className="text-jarvis-green" />
                <span className="text-jarvis-green">Saved!</span>
              </>
            ) : (
              <>
                <Save size={12} />
                Save Settings
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default SettingsOverlay

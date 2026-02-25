import React from 'react'
import { Minus, Square, X, Settings, Wifi, WifiOff } from 'lucide-react'
import { useConnectionStore } from '../../stores/connection-store'
import { useWidgetStore, type WidgetType } from '../../stores/widget-store'

interface TopToolbarProps {
  onOpenSettings: () => void
}

const widgetToggles: { type: WidgetType; label: string }[] = [
  { type: 'chat', label: 'Chat' },
  { type: 'preview', label: 'Preview' },
  { type: 'system-monitor', label: 'Monitor' },
  { type: 'calendar-clock', label: 'Clock' },
  { type: 'quick-actions', label: 'Actions' },
  { type: 'file-manager', label: 'Files' },
  { type: 'search', label: 'Search' },
  { type: 'notifications', label: 'Alerts' }
]

const TopToolbar: React.FC<TopToolbarProps> = ({ onOpenSettings }) => {
  const { connection } = useConnectionStore()
  const { visibleWidgets, toggleWidget } = useWidgetStore()
  const isConnected = connection.status === 'connected'

  return (
    <div className="title-bar-drag flex items-center justify-between h-10 px-4 bg-jarvis-bg/80 border-b border-jarvis-border backdrop-blur-sm z-50 relative">
      {/* Left: Title */}
      <div className="flex items-center gap-3">
        <span className="font-hud text-sm tracking-[0.3em] neon-text font-bold">
          JARVIS
        </span>
        <span className="text-jarvis-text-dim text-xs font-hud-body">
          CONTROL CENTER
        </span>
      </div>

      {/* Center: Widget toggles */}
      <div className="flex items-center gap-1">
        {widgetToggles.map(({ type, label }) => (
          <button
            key={type}
            onClick={() => toggleWidget(type)}
            className={`px-2 py-1 text-[10px] font-hud uppercase tracking-wider rounded-sm transition-all ${
              visibleWidgets.has(type)
                ? 'bg-jarvis-cyan/10 text-jarvis-cyan border border-jarvis-cyan/30'
                : 'text-jarvis-text-dim hover:text-jarvis-text border border-transparent'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Right: Status + Controls */}
      <div className="flex items-center gap-3">
        {/* Connection indicator */}
        <div className="flex items-center gap-2 text-xs">
          {isConnected ? (
            <>
              <Wifi size={12} className="text-jarvis-green" />
              <span className="text-jarvis-green font-hud text-[10px] tracking-wider">
                ONLINE
              </span>
            </>
          ) : (
            <>
              <WifiOff size={12} className="text-jarvis-red" />
              <span className="text-jarvis-red font-hud text-[10px] tracking-wider">
                {connection.status === 'reconnecting' ? 'RECONNECTING' : 'OFFLINE'}
              </span>
            </>
          )}
        </div>

        {/* Settings */}
        <button
          onClick={onOpenSettings}
          className="text-jarvis-text-dim hover:text-jarvis-cyan transition-colors"
        >
          <Settings size={14} />
        </button>

        {/* Window controls */}
        <div className="flex items-center gap-1 ml-2">
          <button
            onClick={() => window.jarvis.minimizeWindow()}
            className="p-1.5 text-jarvis-text-dim hover:text-jarvis-text hover:bg-white/5 rounded-sm transition-colors"
          >
            <Minus size={12} />
          </button>
          <button
            onClick={() => window.jarvis.maximizeWindow()}
            className="p-1.5 text-jarvis-text-dim hover:text-jarvis-text hover:bg-white/5 rounded-sm transition-colors"
          >
            <Square size={10} />
          </button>
          <button
            onClick={() => window.jarvis.closeWindow()}
            className="p-1.5 text-jarvis-text-dim hover:text-jarvis-red hover:bg-red-500/10 rounded-sm transition-colors"
          >
            <X size={12} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default TopToolbar

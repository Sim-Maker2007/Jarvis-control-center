import React, { useEffect } from 'react'
import { Wifi, WifiOff, RefreshCw, Unplug } from 'lucide-react'
import WidgetFrame from './WidgetFrame'
import { useConnectionStore } from '../../stores/connection-store'

const ConnectionStatusWidget: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { connection, setConnection } = useConnectionStore()

  useEffect(() => {
    // Get initial status
    window.jarvis.getConnectionStatus().then(setConnection)

    // Listen for updates
    const unsubscribe = window.jarvis.onConnectionStatus(setConnection)
    return unsubscribe
  }, [])

  const statusColor =
    connection.status === 'connected'
      ? 'text-jarvis-green'
      : connection.status === 'reconnecting' || connection.status === 'connecting'
        ? 'text-jarvis-amber'
        : 'text-jarvis-red'

  const statusBg =
    connection.status === 'connected'
      ? 'bg-jarvis-green'
      : connection.status === 'reconnecting' || connection.status === 'connecting'
        ? 'bg-jarvis-amber'
        : 'bg-jarvis-red'

  const uptime = connection.since
    ? Math.floor((Date.now() - connection.since) / 1000)
    : 0
  const uptimeStr =
    uptime > 3600
      ? `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m`
      : uptime > 60
        ? `${Math.floor(uptime / 60)}m ${uptime % 60}s`
        : `${uptime}s`

  return (
    <WidgetFrame
      id="connection-status"
      title="CONNECTION"
      icon={connection.status === 'connected' ? <Wifi size={12} /> : <WifiOff size={12} />}
      onClose={onClose}
    >
      <div className="p-3 space-y-3">
        {/* Status indicator */}
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${statusBg} ${connection.status === 'connected' ? 'animate-pulse-glow' : ''}`} />
          <span className={`text-xs font-hud uppercase tracking-wider ${statusColor}`}>
            {connection.status}
          </span>
        </div>

        {/* Details */}
        <div className="space-y-1.5">
          {connection.status === 'connected' && (
            <>
              <div className="flex justify-between">
                <span className="text-[10px] text-jarvis-text-dim">Uptime</span>
                <span className="text-[10px] font-mono text-jarvis-text">{uptimeStr}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[10px] text-jarvis-text-dim">Latency</span>
                <span className="text-[10px] font-mono text-jarvis-text">
                  {connection.latency}ms
                </span>
              </div>
            </>
          )}

          {connection.status === 'reconnecting' && (
            <>
              <div className="flex justify-between">
                <span className="text-[10px] text-jarvis-text-dim">Attempt</span>
                <span className="text-[10px] font-mono text-jarvis-amber">
                  #{connection.attempt}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[10px] text-jarvis-text-dim">Next retry</span>
                <span className="text-[10px] font-mono text-jarvis-amber">
                  {(connection.nextRetryMs / 1000).toFixed(1)}s
                </span>
              </div>
            </>
          )}

          {connection.errorMessage && (
            <div className="text-[10px] text-jarvis-red mt-1">
              {connection.errorMessage}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={async () => {
              await window.jarvis.connect()
            }}
            className="glow-btn flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[10px]"
          >
            <RefreshCw size={10} />
            Reconnect
          </button>
          <button
            onClick={async () => {
              await window.jarvis.disconnect()
            }}
            className="glow-btn glow-btn-amber flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[10px]"
          >
            <Unplug size={10} />
            Disconnect
          </button>
        </div>
      </div>
    </WidgetFrame>
  )
}

export default ConnectionStatusWidget

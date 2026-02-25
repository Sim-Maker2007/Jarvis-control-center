import React, { useEffect } from 'react'
import { Bell, Check, Trash2 } from 'lucide-react'
import WidgetFrame from './WidgetFrame'
import { useNotificationStore, type AppNotification } from '../../stores/notification-store'

const NotificationWidget: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { notifications, unreadCount, addNotification, markAllRead, clear } =
    useNotificationStore()

  useEffect(() => {
    const unsubscribe = window.jarvis.onNotification((raw) => {
      addNotification(raw as AppNotification)
    })
    return unsubscribe
  }, [])

  const typeColor = (type: AppNotification['type']): string => {
    switch (type) {
      case 'error':
        return 'text-jarvis-red'
      case 'warning':
        return 'text-jarvis-amber'
      case 'heartbeat':
        return 'text-jarvis-cyan'
      default:
        return 'text-jarvis-green'
    }
  }

  return (
    <WidgetFrame
      id="notifications"
      title="NOTIFICATIONS"
      icon={<Bell size={12} />}
      onClose={onClose}
      headerExtra={
        unreadCount > 0 ? (
          <span className="px-1.5 py-0.5 bg-jarvis-cyan/20 text-jarvis-cyan text-[9px] font-hud rounded-sm">
            {unreadCount}
          </span>
        ) : undefined
      }
    >
      <div className="flex flex-col h-full">
        {/* Actions bar */}
        {notifications.length > 0 && (
          <div className="flex gap-2 px-3 py-1.5 border-b border-jarvis-border">
            <button
              onClick={markAllRead}
              className="text-[10px] text-jarvis-text-dim hover:text-jarvis-cyan flex items-center gap-1 transition-colors"
            >
              <Check size={10} />
              Read all
            </button>
            <button
              onClick={clear}
              className="text-[10px] text-jarvis-text-dim hover:text-jarvis-red flex items-center gap-1 transition-colors"
            >
              <Trash2 size={10} />
              Clear
            </button>
          </div>
        )}

        {/* Notification list */}
        <div className="flex-1 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-4">
              <Bell size={24} className="text-jarvis-cyan/15 mb-2" />
              <span className="text-[10px] text-jarvis-text-dim font-hud uppercase tracking-wider">
                No notifications
              </span>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`px-3 py-2 border-b border-jarvis-border/50 hover:bg-jarvis-cyan/5 transition-colors ${
                  !n.read ? 'bg-jarvis-cyan/3' : ''
                }`}
              >
                <div className="flex items-center gap-2 mb-0.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    n.read ? 'bg-jarvis-text-dim/30' : 'bg-jarvis-cyan'
                  }`} />
                  <span className={`text-[10px] font-hud uppercase tracking-wider ${typeColor(n.type)}`}>
                    {n.title}
                  </span>
                  <span className="text-[9px] text-jarvis-text-dim ml-auto">
                    {new Date(n.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-xs font-hud-body text-jarvis-text pl-3.5 leading-relaxed">
                  {n.body}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </WidgetFrame>
  )
}

export default NotificationWidget

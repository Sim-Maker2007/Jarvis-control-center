import React, { useState, useEffect } from 'react'
import { Zap, Terminal, Globe, Code, FolderOpen, Play } from 'lucide-react'
import WidgetFrame from './WidgetFrame'

interface QuickAction {
  id: string
  name: string
  icon: string
  command: string
}

const iconMap: Record<string, React.ReactNode> = {
  Terminal: <Terminal size={16} />,
  Globe: <Globe size={16} />,
  Code: <Code size={16} />,
  FolderOpen: <FolderOpen size={16} />,
  Play: <Play size={16} />,
  Zap: <Zap size={16} />
}

const QuickActionsWidget: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [actions, setActions] = useState<QuickAction[]>([])
  const [runningId, setRunningId] = useState<string | null>(null)

  useEffect(() => {
    window.jarvis.getSettings().then((settings) => {
      const s = settings as { quickActions?: QuickAction[] }
      setActions(s.quickActions || [])
    })
  }, [])

  const handleExecute = async (action: QuickAction): Promise<void> => {
    setRunningId(action.id)
    try {
      await window.jarvis.executeAction(action.command)
    } catch {
      // silently handle
    }
    setTimeout(() => setRunningId(null), 500)
  }

  return (
    <WidgetFrame
      id="quick-actions"
      title="QUICK ACTIONS"
      icon={<Zap size={12} />}
      onClose={onClose}
    >
      <div className="p-3 grid grid-cols-2 gap-2 h-full content-start overflow-y-auto">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={() => handleExecute(action)}
            disabled={runningId === action.id}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-sm border transition-all ${
              runningId === action.id
                ? 'border-jarvis-green/50 bg-jarvis-green/10'
                : 'border-jarvis-border hover:border-jarvis-cyan/30 hover:bg-jarvis-cyan/5'
            }`}
          >
            <span className={runningId === action.id ? 'text-jarvis-green' : 'text-jarvis-cyan/60'}>
              {iconMap[action.icon] || <Zap size={16} />}
            </span>
            <span className="text-[10px] font-hud uppercase tracking-wider text-jarvis-text-dim">
              {action.name}
            </span>
          </button>
        ))}
      </div>
    </WidgetFrame>
  )
}

export default QuickActionsWidget

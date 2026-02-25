import React, { useState, useEffect } from 'react'
import { Activity, HardDrive, Cpu, Zap } from 'lucide-react'

interface SystemMetrics {
  cpu: { usage: number }
  memory: { percent: number; used: number; total: number }
  timestamp: number
}

const BottomStatusBar: React.FC = () => {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null)
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const unsubscribe = window.jarvis.onSystemMetrics((raw) => {
      setMetrics(raw as SystemMetrics)
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const formatBytes = (bytes: number): string => {
    const gb = bytes / (1024 * 1024 * 1024)
    return `${gb.toFixed(1)}GB`
  }

  return (
    <div className="flex items-center justify-between h-8 px-4 bg-jarvis-bg/80 border-t border-jarvis-border backdrop-blur-sm z-50 relative">
      {/* Left: Power level (CPU) */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Zap size={10} className="text-jarvis-cyan" />
          <span className="text-[10px] font-hud text-jarvis-text-dim tracking-wider">POWER</span>
          <div className="w-24 h-1.5 bg-jarvis-bg rounded-full overflow-hidden border border-jarvis-border">
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${metrics?.cpu.usage || 0}%`,
                background:
                  (metrics?.cpu.usage || 0) > 80
                    ? '#ff1744'
                    : (metrics?.cpu.usage || 0) > 50
                      ? '#ff9100'
                      : '#00e5ff'
              }}
            />
          </div>
          <span className="text-[10px] font-mono text-jarvis-text-dim">
            {metrics?.cpu.usage || 0}%
          </span>
        </div>

        <div className="w-px h-4 bg-jarvis-border" />

        <div className="flex items-center gap-1.5">
          <Cpu size={10} className="text-jarvis-text-dim" />
          <span className="text-[10px] font-mono text-jarvis-text-dim">
            CPU {metrics?.cpu.usage || 0}%
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <HardDrive size={10} className="text-jarvis-text-dim" />
          <span className="text-[10px] font-mono text-jarvis-text-dim">
            RAM {metrics?.memory.percent || 0}%
            {metrics ? ` (${formatBytes(metrics.memory.used)}/${formatBytes(metrics.memory.total)})` : ''}
          </span>
        </div>
      </div>

      {/* Center: Activity indicator */}
      <div className="flex items-center gap-2">
        <Activity size={10} className="text-jarvis-cyan animate-pulse-glow" />
        <span className="text-[10px] font-hud text-jarvis-text-dim tracking-wider">
          SYSTEMS NOMINAL
        </span>
      </div>

      {/* Right: Time */}
      <div className="flex items-center gap-3">
        <span className="text-[10px] font-mono text-jarvis-text-dim">
          {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        </span>
        <span className="text-xs font-hud neon-text tracking-wider">
          {time.toLocaleTimeString('en-US', { hour12: false })}
        </span>
      </div>
    </div>
  )
}

export default BottomStatusBar

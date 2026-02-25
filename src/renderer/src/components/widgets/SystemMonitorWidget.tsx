import React, { useState, useEffect } from 'react'
import { Activity, Cpu, HardDrive, Wifi } from 'lucide-react'
import { LineChart, Line, AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts'
import WidgetFrame from './WidgetFrame'
import { COLORS } from '../../lib/constants'

interface MetricPoint {
  time: number
  value: number
}

interface SystemMetrics {
  cpu: { usage: number; cores: number }
  memory: { used: number; total: number; percent: number }
  network: { rx: number; tx: number }
  disk: { percent: number }
}

const MAX_POINTS = 30

const SystemMonitorWidget: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [cpuHistory, setCpuHistory] = useState<MetricPoint[]>([])
  const [memHistory, setMemHistory] = useState<MetricPoint[]>([])
  const [netHistory, setNetHistory] = useState<{ time: number; rx: number; tx: number }[]>([])
  const [currentMetrics, setCurrentMetrics] = useState<SystemMetrics | null>(null)

  useEffect(() => {
    const unsubscribe = window.jarvis.onSystemMetrics((raw) => {
      const m = raw as SystemMetrics
      setCurrentMetrics(m)
      const now = Date.now()

      setCpuHistory((prev) => [...prev.slice(-(MAX_POINTS - 1)), { time: now, value: m.cpu.usage }])
      setMemHistory((prev) => [
        ...prev.slice(-(MAX_POINTS - 1)),
        { time: now, value: m.memory.percent }
      ])
      setNetHistory((prev) => [
        ...prev.slice(-(MAX_POINTS - 1)),
        { time: now, rx: m.network.rx, tx: m.network.tx }
      ])
    })
    return unsubscribe
  }, [])

  const MiniChart: React.FC<{
    data: MetricPoint[]
    color: string
    label: string
    value: string
    icon: React.ReactNode
  }> = ({ data, color, label, value, icon }) => (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {icon}
          <span className="text-[10px] font-hud uppercase tracking-wider text-jarvis-text-dim">
            {label}
          </span>
        </div>
        <span className="text-xs font-mono" style={{ color }}>
          {value}
        </span>
      </div>
      <div className="h-12 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`grad-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <YAxis domain={[0, 100]} hide />
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={1.5}
              fill={`url(#grad-${label})`}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )

  return (
    <WidgetFrame
      id="system-monitor"
      title="SYSTEM MONITOR"
      icon={<Activity size={12} />}
      onClose={onClose}
    >
      <div className="p-3 space-y-3 h-full overflow-y-auto">
        <MiniChart
          data={cpuHistory}
          color={COLORS.cyan}
          label="CPU"
          value={`${currentMetrics?.cpu.usage || 0}%`}
          icon={<Cpu size={10} className="text-jarvis-cyan" />}
        />
        <MiniChart
          data={memHistory}
          color={COLORS.green}
          label="RAM"
          value={`${currentMetrics?.memory.percent || 0}%`}
          icon={<HardDrive size={10} className="text-jarvis-green" />}
        />
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Wifi size={10} className="text-jarvis-amber" />
              <span className="text-[10px] font-hud uppercase tracking-wider text-jarvis-text-dim">
                Network
              </span>
            </div>
            <div className="flex gap-3">
              <span className="text-[10px] font-mono text-jarvis-cyan">
                {'\u2193'} {((currentMetrics?.network.rx || 0) / 1024).toFixed(1)} KB/s
              </span>
              <span className="text-[10px] font-mono text-jarvis-amber">
                {'\u2191'} {((currentMetrics?.network.tx || 0) / 1024).toFixed(1)} KB/s
              </span>
            </div>
          </div>
          <div className="h-12 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={netHistory} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <Line
                  type="monotone"
                  dataKey="rx"
                  stroke={COLORS.cyan}
                  strokeWidth={1}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="tx"
                  stroke={COLORS.amber}
                  strokeWidth={1}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </WidgetFrame>
  )
}

export default SystemMonitorWidget

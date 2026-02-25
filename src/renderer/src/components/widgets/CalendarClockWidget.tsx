import React, { useState, useEffect } from 'react'
import { Clock, Calendar } from 'lucide-react'
import WidgetFrame from './WidgetFrame'

const CalendarClockWidget: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const hours = now.getHours().toString().padStart(2, '0')
  const minutes = now.getMinutes().toString().padStart(2, '0')
  const seconds = now.getSeconds().toString().padStart(2, '0')

  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  })

  // Get week days
  const today = now.getDay()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - today)

  const weekDays = Array.from({ length: 7 }).map((_, i) => {
    const day = new Date(weekStart)
    day.setDate(weekStart.getDate() + i)
    return {
      label: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][i],
      date: day.getDate(),
      isToday: day.toDateString() === now.toDateString()
    }
  })

  return (
    <WidgetFrame
      id="calendar-clock"
      title="CLOCK"
      icon={<Clock size={12} />}
      onClose={onClose}
    >
      <div className="flex flex-col items-center justify-center h-full p-4">
        {/* Time */}
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-hud neon-text tracking-[0.15em] font-bold">
            {hours}:{minutes}
          </span>
          <span className="text-lg font-hud text-jarvis-cyan/50 tracking-wider">
            {seconds}
          </span>
        </div>

        {/* Date */}
        <div className="text-xs font-hud-body text-jarvis-text-dim mt-2 tracking-wide">
          {dateStr}
        </div>

        {/* Week strip */}
        <div className="flex gap-2 mt-4">
          {weekDays.map((d, i) => (
            <div
              key={i}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-sm ${
                d.isToday
                  ? 'bg-jarvis-cyan/15 border border-jarvis-cyan/30'
                  : ''
              }`}
            >
              <span
                className={`text-[9px] font-hud ${
                  d.isToday ? 'text-jarvis-cyan' : 'text-jarvis-text-dim'
                }`}
              >
                {d.label}
              </span>
              <span
                className={`text-xs font-hud-body font-semibold ${
                  d.isToday ? 'text-jarvis-cyan' : 'text-jarvis-text'
                }`}
              >
                {d.date}
              </span>
            </div>
          ))}
        </div>
      </div>
    </WidgetFrame>
  )
}

export default CalendarClockWidget

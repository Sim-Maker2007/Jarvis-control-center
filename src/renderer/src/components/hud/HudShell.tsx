import React from 'react'
import CentralHudElement from './CentralHudElement'

interface HudShellProps {
  children: React.ReactNode
}

const HudShell: React.FC<HudShellProps> = ({ children }) => {
  return (
    <div className="hud-shell scanlines">
      <CentralHudElement />

      {/* Corner decorations */}
      <div className="fixed top-10 left-0 w-6 h-6 border-l border-t border-jarvis-cyan/20 pointer-events-none z-40" />
      <div className="fixed top-10 right-0 w-6 h-6 border-r border-t border-jarvis-cyan/20 pointer-events-none z-40" />
      <div className="fixed bottom-8 left-0 w-6 h-6 border-l border-b border-jarvis-cyan/20 pointer-events-none z-40" />
      <div className="fixed bottom-8 right-0 w-6 h-6 border-r border-b border-jarvis-cyan/20 pointer-events-none z-40" />

      {/* Content area between toolbars */}
      <div className="relative z-10" style={{ height: 'calc(100vh - 72px)', marginTop: '40px' }}>
        {children}
      </div>
    </div>
  )
}

export default HudShell

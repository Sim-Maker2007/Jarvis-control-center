import React from 'react'

const CentralHudElement: React.FC = () => {
  return (
    <div
      className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0"
      style={{ opacity: 0.12 }}
    >
      <svg width="600" height="600" viewBox="0 0 600 600" fill="none">
        {/* Concentric circles */}
        {[280, 220, 160, 100, 50].map((r) => (
          <circle
            key={r}
            cx="300"
            cy="300"
            r={r}
            stroke="rgba(0, 229, 255, 0.3)"
            strokeWidth="0.5"
            fill="none"
          />
        ))}

        {/* Crosshairs */}
        <line x1="300" y1="10" x2="300" y2="590" stroke="rgba(0, 229, 255, 0.15)" strokeWidth="0.5" />
        <line x1="10" y1="300" x2="590" y2="300" stroke="rgba(0, 229, 255, 0.15)" strokeWidth="0.5" />

        {/* Diagonal lines */}
        <line x1="100" y1="100" x2="500" y2="500" stroke="rgba(0, 229, 255, 0.08)" strokeWidth="0.5" />
        <line x1="500" y1="100" x2="100" y2="500" stroke="rgba(0, 229, 255, 0.08)" strokeWidth="0.5" />

        {/* Compass labels */}
        <text x="300" y="30" textAnchor="middle" fill="rgba(0, 229, 255, 0.4)" fontSize="10" fontFamily="Orbitron">N</text>
        <text x="300" y="585" textAnchor="middle" fill="rgba(0, 229, 255, 0.4)" fontSize="10" fontFamily="Orbitron">S</text>
        <text x="585" y="305" textAnchor="middle" fill="rgba(0, 229, 255, 0.4)" fontSize="10" fontFamily="Orbitron">E</text>
        <text x="15" y="305" textAnchor="middle" fill="rgba(0, 229, 255, 0.4)" fontSize="10" fontFamily="Orbitron">W</text>

        {/* Tick marks around outer circle */}
        {Array.from({ length: 72 }).map((_, i) => {
          const angle = (i * 5 * Math.PI) / 180
          const r1 = 275
          const r2 = i % 3 === 0 ? 290 : 283
          return (
            <line
              key={i}
              x1={300 + r1 * Math.sin(angle)}
              y1={300 - r1 * Math.cos(angle)}
              x2={300 + r2 * Math.sin(angle)}
              y2={300 - r2 * Math.cos(angle)}
              stroke="rgba(0, 229, 255, 0.25)"
              strokeWidth="0.5"
            />
          )
        })}

        {/* Rotating sweep arm */}
        <g style={{ transformOrigin: '300px 300px', animation: 'rotate 20s linear infinite' }}>
          <line x1="300" y1="300" x2="300" y2="25" stroke="rgba(0, 229, 255, 0.3)" strokeWidth="1" />
          <path
            d="M300,300 L290,40 A280,280 0 0,1 300,25 Z"
            fill="url(#sweepGradient)"
          />
        </g>

        <defs>
          <linearGradient id="sweepGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(0, 229, 255, 0)" />
            <stop offset="100%" stopColor="rgba(0, 229, 255, 0.08)" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}

export default CentralHudElement

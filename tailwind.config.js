/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/src/**/*.{tsx,ts,jsx,js,html}', './src/renderer/index.html'],
  theme: {
    extend: {
      colors: {
        jarvis: {
          bg: '#0a0a0f',
          'bg-light': '#0f1018',
          panel: 'rgba(0, 20, 40, 0.6)',
          'panel-hover': 'rgba(0, 30, 60, 0.7)',
          cyan: '#00e5ff',
          'cyan-dim': '#006680',
          'cyan-glow': 'rgba(0, 229, 255, 0.15)',
          blue: '#1e88e5',
          amber: '#ff9100',
          'amber-dim': '#804800',
          green: '#00e676',
          red: '#ff1744',
          text: '#b0bec5',
          'text-bright': '#eceff1',
          'text-dim': '#546e7a',
          border: 'rgba(0, 229, 255, 0.2)',
          'border-bright': 'rgba(0, 229, 255, 0.5)'
        }
      },
      fontFamily: {
        hud: ['Orbitron', 'sans-serif'],
        'hud-body': ['Rajdhani', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      boxShadow: {
        'glow-sm': '0 0 5px rgba(0, 229, 255, 0.3)',
        glow: '0 0 10px rgba(0, 229, 255, 0.3), 0 0 20px rgba(0, 229, 255, 0.1)',
        'glow-lg':
          '0 0 15px rgba(0, 229, 255, 0.4), 0 0 30px rgba(0, 229, 255, 0.2), 0 0 45px rgba(0, 229, 255, 0.1)',
        'glow-amber': '0 0 10px rgba(255, 145, 0, 0.3), 0 0 20px rgba(255, 145, 0, 0.1)'
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        scan: 'scan 4s linear infinite',
        'rotate-slow': 'rotate 20s linear infinite',
        flicker: 'flicker 0.15s ease-in-out'
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' }
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' }
        },
        rotate: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' }
        },
        flicker: {
          '0%': { opacity: '1' },
          '50%': { opacity: '0.8' },
          '100%': { opacity: '1' }
        }
      }
    }
  },
  plugins: []
}

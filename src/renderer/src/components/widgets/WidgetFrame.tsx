import React, { Component, type ReactNode } from 'react'
import { Minus, X } from 'lucide-react'

// Error Boundary for widget isolation
interface ErrorBoundaryProps {
  widgetId: string
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

class WidgetErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-full p-4 text-center">
          <span className="text-jarvis-red text-xs font-hud uppercase tracking-wider mb-2">
            Widget Error
          </span>
          <p className="text-jarvis-text-dim text-xs mb-3">
            {this.state.error?.message || 'Something went wrong'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="glow-btn text-[10px]"
          >
            Retry
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

interface WidgetFrameProps {
  id: string
  title: string
  icon?: ReactNode
  children: ReactNode
  onClose?: () => void
  className?: string
  headerExtra?: ReactNode
}

const WidgetFrame: React.FC<WidgetFrameProps> = ({
  id,
  title,
  icon,
  children,
  onClose,
  className = '',
  headerExtra
}) => {
  return (
    <div className={`widget-panel corner-decor h-full flex flex-col ${className}`}>
      {/* Title bar - also serves as drag handle for react-grid-layout */}
      <div className="widget-titlebar drag-handle">
        {icon && <span className="opacity-70">{icon}</span>}
        <span className="flex-1">{title}</span>
        {headerExtra}
        {onClose && (
          <button
            onClick={onClose}
            className="opacity-50 hover:opacity-100 hover:text-jarvis-red transition-all"
          >
            <X size={10} />
          </button>
        )}
      </div>

      {/* Widget content */}
      <div className="flex-1 overflow-hidden">
        <WidgetErrorBoundary widgetId={id}>
          {children}
        </WidgetErrorBoundary>
      </div>
    </div>
  )
}

export default WidgetFrame

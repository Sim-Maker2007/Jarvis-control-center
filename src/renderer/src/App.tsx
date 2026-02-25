import React, { useState, useCallback, useEffect } from 'react'
import RGL, { WidthProvider, type Layout } from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

import HudShell from './components/hud/HudShell'
import TopToolbar from './components/hud/TopToolbar'
import BottomStatusBar from './components/hud/BottomStatusBar'
import SettingsOverlay from './components/SettingsOverlay'

import ChatWidget from './components/widgets/ChatWidget'
import PreviewWidget from './components/widgets/PreviewWidget'
import SystemMonitorWidget from './components/widgets/SystemMonitorWidget'
import CalendarClockWidget from './components/widgets/CalendarClockWidget'
import QuickActionsWidget from './components/widgets/QuickActionsWidget'
import FileManagerWidget from './components/widgets/FileManagerWidget'
import SearchWidget from './components/widgets/SearchWidget'
import NotificationWidget from './components/widgets/NotificationWidget'
import ConnectionStatusWidget from './components/widgets/ConnectionStatusWidget'

import { useWidgetStore, type WidgetType } from './stores/widget-store'

const ReactGridLayout = WidthProvider(RGL)

const COLS = 12
const ROW_HEIGHT = 60
const MARGIN: [number, number] = [8, 8]

const widgetComponentMap: Record<WidgetType, React.FC<{ onClose?: () => void }>> = {
  chat: ChatWidget,
  preview: PreviewWidget,
  'system-monitor': SystemMonitorWidget,
  'calendar-clock': CalendarClockWidget,
  'quick-actions': QuickActionsWidget,
  'file-manager': FileManagerWidget,
  search: SearchWidget,
  notifications: NotificationWidget,
  'connection-status': ConnectionStatusWidget
}

const App: React.FC = () => {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { visibleWidgets, layouts, setLayouts, toggleWidget } = useWidgetStore()

  // Load saved layout
  useEffect(() => {
    window.jarvis.getWidgetLayout().then((saved) => {
      if (saved) {
        const parsed = saved as { layouts?: Layout[] }
        if (parsed.layouts) {
          setLayouts(parsed.layouts as typeof layouts)
        }
      }
    })
  }, [])

  // Debounced layout save
  const saveLayoutTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleLayoutChange = useCallback(
    (newLayout: Layout[]) => {
      setLayouts(newLayout as typeof layouts)
      if (saveLayoutTimer.current) clearTimeout(saveLayoutTimer.current)
      saveLayoutTimer.current = setTimeout(() => {
        window.jarvis.saveWidgetLayout({ layouts: newLayout })
      }, 300)
    },
    [setLayouts]
  )

  // Filter layouts to only visible widgets
  const visibleLayouts = layouts.filter((l) => visibleWidgets.has(l.i as WidgetType))

  return (
    <div className="w-screen h-screen overflow-hidden bg-jarvis-bg">
      <TopToolbar onOpenSettings={() => setSettingsOpen(true)} />

      <HudShell>
        <ReactGridLayout
          layout={visibleLayouts}
          cols={COLS}
          rowHeight={ROW_HEIGHT}
          margin={MARGIN}
          onLayoutChange={handleLayoutChange}
          draggableHandle=".drag-handle"
          compactType="vertical"
          useCSSTransforms={false}
        >
          {visibleLayouts.map((layout) => {
            const type = layout.i as WidgetType
            const WidgetComponent = widgetComponentMap[type]
            if (!WidgetComponent) return null

            return (
              <div key={layout.i}>
                <WidgetComponent onClose={() => toggleWidget(type)} />
              </div>
            )
          })}
        </ReactGridLayout>
      </HudShell>

      <BottomStatusBar />

      <SettingsOverlay isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}

export default App

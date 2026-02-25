import React, { useState } from 'react'
import { Eye, ZoomIn, ZoomOut, Copy, ExternalLink } from 'lucide-react'
import WidgetFrame from './WidgetFrame'

type PreviewContent =
  | { type: 'image'; src: string; name: string }
  | { type: 'code'; code: string; language: string }
  | { type: 'text'; content: string; title: string }
  | null

const PreviewWidget: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [preview, setPreview] = useState<PreviewContent>(null)
  const [zoom, setZoom] = useState(1)

  // This widget receives content when users click images/code blocks in chat
  // For now, show an empty state with instructions

  return (
    <WidgetFrame
      id="preview"
      title="PREVIEW"
      icon={<Eye size={12} />}
      onClose={onClose}
      headerExtra={
        preview?.type === 'image' ? (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setZoom((z) => Math.max(0.25, z - 0.25))}
              className="opacity-50 hover:opacity-100 transition-opacity"
            >
              <ZoomOut size={10} />
            </button>
            <span className="text-[9px] font-mono min-w-[32px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
              className="opacity-50 hover:opacity-100 transition-opacity"
            >
              <ZoomIn size={10} />
            </button>
          </div>
        ) : undefined
      }
    >
      <div className="h-full overflow-auto p-3">
        {!preview ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Eye size={32} className="text-jarvis-cyan/15 mb-3" />
            <span className="text-[10px] text-jarvis-text-dim font-hud uppercase tracking-wider">
              Preview Panel
            </span>
            <span className="text-xs text-jarvis-text-dim mt-1">
              Click images or code blocks in chat to preview here
            </span>
          </div>
        ) : preview.type === 'image' ? (
          <div className="flex items-center justify-center h-full">
            <img
              src={preview.src}
              alt={preview.name}
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
              className="max-w-full max-h-full object-contain transition-transform"
            />
          </div>
        ) : preview.type === 'code' ? (
          <div className="relative">
            <button
              onClick={() => navigator.clipboard.writeText(preview.code)}
              className="absolute top-2 right-2 p-1.5 text-jarvis-text-dim hover:text-jarvis-cyan transition-colors bg-jarvis-bg/80 rounded-sm"
            >
              <Copy size={12} />
            </button>
            <pre className="text-xs font-mono text-jarvis-text p-3 bg-jarvis-bg/50 border border-jarvis-border rounded-sm overflow-auto">
              <code>{preview.code}</code>
            </pre>
          </div>
        ) : (
          <div className="text-sm font-hud-body text-jarvis-text leading-relaxed">
            {preview.content}
          </div>
        )}
      </div>
    </WidgetFrame>
  )
}

export default PreviewWidget

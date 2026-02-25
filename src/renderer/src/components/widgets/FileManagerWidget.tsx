import React, { useState, useEffect } from 'react'
import {
  FolderOpen,
  File,
  Folder,
  Download,
  FileText,
  Home,
  ArrowLeft,
  Image as ImageIcon
} from 'lucide-react'
import WidgetFrame from './WidgetFrame'

interface FileEntry {
  name: string
  path: string
  isDirectory: boolean
  size: number
  modified: number
  extension: string
}

const quickPaths = [
  { label: 'Home', path: '~', icon: <Home size={12} /> },
  { label: 'Downloads', path: '~/Downloads', icon: <Download size={12} /> },
  { label: 'Documents', path: '~/Documents', icon: <FileText size={12} /> },
  { label: 'Desktop', path: '~/Desktop', icon: <FolderOpen size={12} /> }
]

const formatSize = (bytes: number): string => {
  if (bytes === 0) return '--'
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}

const getFileIcon = (entry: FileEntry): React.ReactNode => {
  if (entry.isDirectory) return <Folder size={12} className="text-jarvis-cyan/60" />
  const ext = entry.extension.toLowerCase()
  if (['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'].includes(ext))
    return <ImageIcon size={12} className="text-jarvis-amber/60" />
  return <File size={12} className="text-jarvis-text-dim" />
}

const FileManagerWidget: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [currentPath, setCurrentPath] = useState('')
  const [files, setFiles] = useState<FileEntry[]>([])
  const [history, setHistory] = useState<string[]>([])

  const resolvePath = (p: string): string => {
    if (p.startsWith('~')) {
      return p.replace('~', process.env.HOME || '/home')
    }
    return p
  }

  const navigateTo = async (path: string): Promise<void> => {
    const resolved = resolvePath(path)
    const entries = await window.jarvis.listDirectory(resolved)
    setFiles(entries as FileEntry[])
    if (currentPath) {
      setHistory((prev) => [...prev, currentPath])
    }
    setCurrentPath(resolved)
  }

  const goBack = (): void => {
    if (history.length > 0) {
      const prev = history[history.length - 1]
      setHistory((h) => h.slice(0, -1))
      window.jarvis.listDirectory(prev).then((entries) => {
        setFiles(entries as FileEntry[])
        setCurrentPath(prev)
      })
    }
  }

  const handleClick = (entry: FileEntry): void => {
    if (entry.isDirectory) {
      navigateTo(entry.path)
    } else {
      window.jarvis.openFile(entry.path)
    }
  }

  useEffect(() => {
    navigateTo('~')
  }, [])

  return (
    <WidgetFrame
      id="file-manager"
      title="FILES"
      icon={<FolderOpen size={12} />}
      onClose={onClose}
    >
      <div className="flex flex-col h-full">
        {/* Quick access */}
        <div className="flex gap-1 p-2 border-b border-jarvis-border">
          {history.length > 0 && (
            <button
              onClick={goBack}
              className="p-1.5 text-jarvis-text-dim hover:text-jarvis-cyan transition-colors"
            >
              <ArrowLeft size={12} />
            </button>
          )}
          {quickPaths.map((qp) => (
            <button
              key={qp.label}
              onClick={() => navigateTo(qp.path)}
              className="flex items-center gap-1 px-2 py-1 text-[10px] font-hud uppercase tracking-wider text-jarvis-text-dim hover:text-jarvis-cyan hover:bg-jarvis-cyan/5 rounded-sm transition-all"
            >
              {qp.icon}
              {qp.label}
            </button>
          ))}
        </div>

        {/* Path display */}
        <div className="px-3 py-1.5 text-[10px] font-mono text-jarvis-text-dim border-b border-jarvis-border truncate">
          {currentPath}
        </div>

        {/* File list */}
        <div className="flex-1 overflow-y-auto">
          {files
            .sort((a, b) => {
              if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1
              return a.name.localeCompare(b.name)
            })
            .map((entry) => (
              <button
                key={entry.path}
                onClick={() => handleClick(entry)}
                className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-jarvis-cyan/5 transition-colors text-left"
              >
                {getFileIcon(entry)}
                <span className="flex-1 text-xs font-hud-body text-jarvis-text truncate">
                  {entry.name}
                </span>
                <span className="text-[10px] font-mono text-jarvis-text-dim">
                  {formatSize(entry.size)}
                </span>
              </button>
            ))}
        </div>
      </div>
    </WidgetFrame>
  )
}

export default FileManagerWidget

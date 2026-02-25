import React, { useState, useEffect } from 'react'
import { Search } from 'lucide-react'
import WidgetFrame from './WidgetFrame'

const SearchWidget: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [query, setQuery] = useState('')
  const [searchEngine, setSearchEngine] = useState('https://www.google.com/search?q=')

  useEffect(() => {
    window.jarvis.getSettings().then((settings) => {
      const s = settings as { searchEngine?: string }
      if (s.searchEngine) setSearchEngine(s.searchEngine)
    })
  }, [])

  const handleSearch = (): void => {
    if (!query.trim()) return
    const url = searchEngine + encodeURIComponent(query.trim())
    window.jarvis.openSearch(url)
    setQuery('')
  }

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <WidgetFrame
      id="search"
      title="SEARCH"
      icon={<Search size={12} />}
      onClose={onClose}
    >
      <div className="flex items-center gap-2 p-3 h-full">
        <Search size={14} className="text-jarvis-cyan/50 flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search the web..."
          className="hud-input flex-1 text-sm"
        />
        <button
          onClick={handleSearch}
          disabled={!query.trim()}
          className="glow-btn py-1.5 px-3 text-[10px] disabled:opacity-30"
        >
          GO
        </button>
      </div>
    </WidgetFrame>
  )
}

export default SearchWidget

'use client'

import { useDocsSearch } from 'fumadocs-core/search/client'
import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import { getPageIcon } from '@/lib/page-icons'
import { cn, plainText } from '@/lib/utils'

export function SearchTrigger() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen(true)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={cn(
          'flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2.5 rounded-full sm:mr-1 sm:min-h-10 sm:w-60 sm:border sm:border-border sm:bg-card sm:pr-1.5 sm:pl-3.5',
          'text-sm text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground'
        )}
      >
        <SearchIcon className="w-5 h-5 shrink-0 sm:w-4 sm:h-4" />
        <span className="flex-1 text-left max-sm:sr-only">Search the docs</span>
        <kbd className="hidden rounded-full border border-border px-2 py-1 font-sans text-xs text-muted-foreground sm:inline">⌘K</kbd>
      </button>

      {open && <SearchDialog onClose={() => setOpen(false)} />}
    </>
  )
}

/** Where most people are heading, for when nothing has been typed yet. */
const SUGGESTIONS = [
  { name: 'Quickstart', url: '/docs/quickstart' },
  { name: 'Shared Memory', url: '/docs/shared-memory' },
  { name: 'Searching Memory', url: '/docs/searching-memory' },
  { name: 'Error Handling', url: '/docs/error-handling' },
  { name: 'Python API reference', url: '/docs/reference/python/memsy-client' },
  { name: 'Node API reference', url: '/docs/reference/node/memsy-client' },
]

interface SearchDialogProps {
  onClose: () => void
}

// Highlight matching text in a string
function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query.trim()) {
    return <>{text}</>
  }

  const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'))

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} className="bg-yellow-200 dark:bg-yellow-800/50 text-inherit rounded-sm px-0.5">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}

function SearchDialog({ onClose }: SearchDialogProps) {
  const router = useRouter()
  const { search, setSearch, query } = useDocsSearch({ type: 'fetch' })
  const [selectedIndex, setSelectedIndex] = useState(0)
  const resultsRef = useRef<HTMLUListElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const results = query.data && query.data !== 'empty' ? query.data : []
  const urls = search.length === 0 ? SUGGESTIONS.map((page) => page.url) : results.map((result) => result.url)

  // Reset selection when results change
  useEffect(() => {
    setSelectedIndex(0)
  }, [query.data, search.length])

  const handleSelect = useCallback(
    (url: string) => {
      router.push(url)
      onClose()
    },
    [router, onClose]
  )

  const onKeyDown = (e: React.KeyboardEvent) => {
    // On the close button, Enter closes.
    if (urls.length === 0 || e.target instanceof HTMLButtonElement) return
    if (e.key === 'ArrowDown') setSelectedIndex((prev) => (prev + 1) % urls.length)
    else if (e.key === 'ArrowUp') setSelectedIndex((prev) => (prev - 1 + urls.length) % urls.length)
    else if (e.key === 'Enter' && urls[selectedIndex]) handleSelect(urls[selectedIndex])
    else return
    e.preventDefault()
  }

  // Scroll selected item into view
  useEffect(() => {
    if (resultsRef.current) {
      const selectedItem = resultsRef.current.children[selectedIndex] as HTMLElement
      if (selectedItem) {
        selectedItem.scrollIntoView({ block: 'nearest' })
      }
    }
  }, [selectedIndex])

  // The browser keeps the focus inside and closes on Escape. The page behind still has to be held.
  useEffect(() => {
    dialogRef.current?.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-label="Search the docs"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      onKeyDown={onKeyDown}
      className="search-dialog mx-auto mt-[12vh] mb-auto w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-2xl border border-border bg-popover p-0 text-popover-foreground shadow-2xl"
    >
          {/* Search input */}
          <div className="flex items-center gap-3 border-b border-border pr-1.5 pl-4">
            <SearchIcon className="w-5 h-5 text-muted-foreground shrink-0" aria-hidden="true" />
            <input
              type="text"
              role="combobox"
              aria-expanded={urls.length > 0}
              aria-controls="search-options"
              aria-activedescendant={urls.length > 0 ? `search-option-${selectedIndex}` : undefined}
              aria-label="Search documentation"
              placeholder="Search the docs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-w-0 flex-1 py-4 bg-transparent text-foreground placeholder:text-muted-foreground text-base border-none outline-none focus:outline-none focus:ring-0 focus:border-none"
              style={{ outline: 'none', boxShadow: 'none' }}
              autoFocus
            />
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close search"
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          {/* Results */}
          <div className="max-h-[60vh] overflow-y-auto">
            {search.length === 0 ? (
              <ul ref={resultsRef} id="search-options" role="listbox" aria-label="Suggested pages" className="p-2">
                {SUGGESTIONS.map((page, index) => {
                  const Icon = getPageIcon(page.url)
                  return (
                    <li key={page.url} role="presentation">
                      <button
                        type="button"
                        id={`search-option-${index}`}
                        tabIndex={-1}
                        role="option"
                        aria-selected={selectedIndex === index}
                        onClick={() => handleSelect(page.url)}
                        onMouseEnter={() => setSelectedIndex(index)}
                        className={cn(
                          'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left',
                          selectedIndex === index ? 'bg-foreground/[0.07] text-foreground' : 'text-body',
                        )}
                      >
                        <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
                        {page.name}
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : query.isLoading ? (
              <div className="p-8 text-center text-muted-foreground">
                <p>Searching...</p>
              </div>
            ) : results.length > 0 ? (
              <ul ref={resultsRef} id="search-options" role="listbox" aria-label="Search results" className="py-2">
                {results.map((result, index) => {
                  // A page, followed by the headings and passages in it that match.
                  const isPage = result.type === 'page'
                  const path = result.breadcrumbs?.slice(1).join(' / ')

                  return (
                    <li key={result.id} role="presentation">
                      <button
                        type="button"
                        id={`search-option-${index}`}
                        tabIndex={-1}
                        onClick={() => handleSelect(result.url)}
                        onMouseEnter={() => setSelectedIndex(index)}
                        role="option"
                        aria-selected={selectedIndex === index}
                        className={cn(
                          'w-full px-4 text-left transition-colors',
                          isPage ? 'pt-4 pb-2' : 'py-2',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]',
                          selectedIndex === index
                            ? 'bg-muted'
                            : 'hover:bg-muted/50'
                        )}
                      >
                        {isPage ? (
                          <div className="flex items-baseline justify-between gap-4">
                            <span className="font-semibold text-foreground">
                              <HighlightedText text={plainText(result.content)} query={search} />
                            </span>
                            {path && <span className="shrink-0 text-xs text-muted-foreground">{path}</span>}
                          </div>
                        ) : (
                          <div
                            className={cn(
                              'line-clamp-2 border-l border-border pl-3 text-sm leading-relaxed',
                              result.type === 'heading' ? 'text-foreground' : 'text-muted-foreground',
                            )}
                          >
                            <HighlightedText text={plainText(result.content)} query={search} />
                          </div>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <p>No results found for &quot;{search}&quot;</p>
              </div>
            )}
          </div>

          <p className="hidden gap-5 border-t border-border px-4 py-2.5 text-xs text-muted-foreground sm:flex">
            <span>↑ ↓ to move</span>
            <span>↵ to open</span>
            <span>esc to close</span>
          </p>
    </dialog>
  )
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  )
}

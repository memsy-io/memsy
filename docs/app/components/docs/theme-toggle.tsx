'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

export function ThemeToggle() {
  // Resolved, because the setting itself can also be "system".
  const { resolvedTheme: theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="w-11 h-11" />
  }

  /** The other theme opens up from the button, where the browser can do that. */
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const swap = () => flushSync(() => setTheme(theme === 'dark' ? 'light' : 'dark'))
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return swap()

    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    const [x, y] = [left + width / 2, top + height / 2]
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const circle = (r: number) => `circle(${r}px at ${x}px ${y}px)`
    document.startViewTransition(swap).ready.then(
      () =>
        document.documentElement.animate(
          { clipPath: [circle(0), circle(reach)] },
          { duration: 520, easing: 'cubic-bezier(0.3, 0, 0.1, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      () => {}, // skipped, because another one began; the theme has changed all the same
    )
  }

  return (
    <button
      onClick={toggle}
      className="flex items-center justify-center w-11 h-11 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? (
        <svg aria-hidden="true" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      ) : (
        <svg aria-hidden="true" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )}
    </button>
  )
}

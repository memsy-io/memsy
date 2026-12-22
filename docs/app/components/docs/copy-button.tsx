'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Copy, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CopyButtonProps {
  /** Read when pressed, because code is only known once it is on the page. */
  text: () => string | undefined | Promise<string>
  label: string
  className?: string
  children?: React.ReactNode
}

/** Copies, then shows for two seconds whether it worked. */
export function CopyButton({ text, label, className, children }: CopyButtonProps) {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      const value = await text()
      if (!value) throw new Error('Nothing to copy')
      await navigator.clipboard.writeText(value)
      setResult('copied')
    } catch (error) {
      console.warn('Copy failed', error)
      setResult('failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setResult(null), 2000)
  }

  const icon = 'col-start-1 row-start-1 size-4 transition-[scale,opacity] duration-200'
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={children ? undefined : label}
      className={cn(
        'inline-flex h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm text-muted-foreground transition-colors hover:text-foreground',
        className,
      )}
    >
      <span aria-hidden="true" className="grid place-items-center">
        <Copy className={cn(icon, result && 'scale-50 opacity-0')} />
        <Check className={cn(icon, 'text-[var(--good)]', result !== 'copied' && 'scale-50 opacity-0')} strokeWidth={2.5} />
        <X className={cn(icon, 'text-destructive', result !== 'failed' && 'scale-50 opacity-0')} strokeWidth={2.5} />
      </span>
      {children}
      <span role="status" className="sr-only">
        {result === 'copied' ? 'Copied' : result === 'failed' ? 'Could not copy' : ''}
      </span>
    </button>
  )
}

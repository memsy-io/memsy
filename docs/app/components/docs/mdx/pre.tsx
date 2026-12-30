'use client'

import { useRef } from 'react'
import { cn } from '@/lib/utils'
import { CopyButton } from '../copy-button'

interface PreProps extends React.HTMLAttributes<HTMLPreElement> {
  children: React.ReactNode
  /** File name, from ```json title="config.json" */
  title?: string
  /** The language's icon, as SVG source. The highlighter adds it to every block. */
  icon?: string
}

export function Pre({ children, className, title, icon: _icon, ...props }: PreProps) {
  const preRef = useRef<HTMLPreElement>(null)

  return (
    <div className="code-frame group/code relative my-6 overflow-hidden rounded-xl border border-border bg-code">
      {title && (
        <p className="border-b border-border px-4 py-2.5 font-mono text-[0.8125rem] text-muted-foreground">{title}</p>
      )}
      <pre ref={preRef} className={cn('overflow-x-auto p-4 text-[0.8125rem] leading-[1.7]', className)} {...props}>
        {children}
      </pre>
      <CopyButton
        text={() => preRef.current?.textContent ?? undefined}
        label="Copy the code"
        className={cn(
          'absolute right-1.5 bg-code/90',
          title ? 'top-[3px]' : 'top-1.5',
          // Always there where nothing can hover, and when reached with the keyboard.
          'opacity-0 transition-[opacity,color] group-hover/code:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100',
        )}
      />
    </div>
  )
}

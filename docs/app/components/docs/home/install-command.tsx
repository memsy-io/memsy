'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { CopyButton } from '../copy-button'

const COMMANDS = { Python: 'pip install memsy', Node: 'npm install @memsy-io/memsy' }

export function InstallCommand() {
  const [language, setLanguage] = useState<keyof typeof COMMANDS>('Python')

  return (
    <div className="flex min-h-11 max-w-full items-center gap-1 rounded-full border border-border bg-card pr-1 pl-1.5">
      {(Object.keys(COMMANDS) as Array<keyof typeof COMMANDS>).map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={name === language}
          onClick={() => setLanguage(name)}
          className={cn(
            'min-h-8 cursor-pointer rounded-full px-3 text-sm transition-colors',
            name === language ? 'bg-foreground/[0.08] text-foreground' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {name}
        </button>
      ))}
      {/* Both commands take the same place, so the box is as wide as the longer one and never moves. */}
      <span className="grid min-w-0 pl-2 [&>*]:col-start-1 [&>*]:row-start-1">
        {(Object.keys(COMMANDS) as Array<keyof typeof COMMANDS>).map((name) => (
          <code key={name} className={cn('truncate text-[0.8125rem] text-body', name !== language && 'invisible')}>
            {COMMANDS[name]}
          </code>
        ))}
      </span>
      <CopyButton text={() => COMMANDS[language]} label="Copy the install command" className="rounded-full" />
    </div>
  )
}

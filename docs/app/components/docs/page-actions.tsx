'use client'

import { useId, useRef } from 'react'
import { ArrowUpRight, ChevronDown, FileText } from 'lucide-react'
import { CopyButton } from './copy-button'

/** Take the page along: as Markdown, or straight into an assistant. */
export function PageActions({ url }: { url: string }) {
  const id = useId()
  const menu = useRef<HTMLDivElement>(null)
  const markdown = `${url}.md`

  const ask = (assistant: string) => {
    const prompt = `Read ${location.origin}${markdown} and help me with it.`
    window.open(`${assistant}${encodeURIComponent(prompt)}`, '_blank', 'noopener')
    menu.current?.hidePopover()
  }
  // A popover opens on top of everything, so it has to be told where its button is.
  const place = (e: React.ToggleEvent<HTMLDivElement>) => {
    if (e.newState !== 'open') return
    const button = e.currentTarget.previousElementSibling!.getBoundingClientRect()
    e.currentTarget.style.top = `${button.bottom + 8}px`
    e.currentTarget.style.left = `${Math.max(12, button.right - 240)}px`
    addEventListener('scroll', () => menu.current?.hidePopover(), { once: true })
  }

  const item =
    'flex min-h-10 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-left text-sm text-body transition-colors hover:bg-foreground/[0.07] hover:text-foreground'

  return (
    <div className="flex w-fit shrink-0 items-center rounded-full border border-border">
      <CopyButton
        text={() => fetch(markdown).then((response) => (response.ok ? response.text() : ''))}
        label="Copy page"
        className="rounded-l-full pr-3 pl-4 text-body"
      >
        Copy page
      </CopyButton>
      <button
        type="button"
        popoverTarget={id}
        aria-label="More ways to use this page"
        className="grid h-9 w-9 cursor-pointer place-items-center rounded-r-full border-l border-border text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronDown aria-hidden="true" className="size-4" />
      </button>
      <div
        ref={menu}
        id={id}
        popover="auto"
        onBeforeToggle={place}
        className="menu fixed m-0 w-60 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl shadow-black/20"
      >
        <a href={markdown} target="_blank" rel="noopener" className={item}>
          View as Markdown
          <FileText aria-hidden="true" className="size-4 text-muted-foreground" />
        </a>
        <button type="button" onClick={() => ask('https://claude.ai/new?q=')} className={item}>
          Ask Claude about it
          <ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground" />
        </button>
        <button type="button" onClick={() => ask('https://chatgpt.com/?q=')} className={item}>
          Ask ChatGPT about it
          <ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  )
}

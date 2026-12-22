'use client'

import { AnchorProvider, useActiveAnchors, type TOCItemType } from 'fumadocs-core/toc'
import { cn } from '@/lib/utils'

/** The headings of a page. The lit part of the line is what is on screen right now. */
export function DocsTOC({ toc }: { toc: TOCItemType[] }) {
  // The column stays even without a list, so that no page starts somewhere else.
  if (toc.length === 0) return <div className="hidden w-56 shrink-0 xl:block" />

  return (
    <aside className="hidden w-56 shrink-0 xl:block">
      <nav aria-label="On this page" className="quiet-scroll sticky top-16 -mt-10 max-h-[calc(100dvh-4rem)] overflow-y-auto pt-10 pb-16">
        <p className="mb-4 text-sm font-medium">On this page</p>
        <AnchorProvider toc={toc}>
          <Items toc={toc} />
        </AnchorProvider>
      </nav>
    </aside>
  )
}

function Items({ toc }: { toc: TOCItemType[] }) {
  const active = useActiveAnchors()
  const lit = toc.map((item) => active.includes(item.url.slice(1)))

  return (
    <ul className="toc relative border-l border-border text-sm">
      {toc.map((item, i) => (
        <li key={item.url} data-first={i === lit.indexOf(true) || undefined} data-last={i === lit.lastIndexOf(true) || undefined}>
          <a
            href={item.url}
            className={cn(
              'block py-1.5 leading-snug transition-colors duration-300',
              item.depth > 2 ? 'pl-7' : 'pl-4',
              lit[i] ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {item.title}
          </a>
        </li>
      ))}
    </ul>
  )
}

/** The same list for screens without room for a column. */
export function InlineTOC({ toc }: { toc: TOCItemType[] }) {
  if (toc.length < 3) return null

  return (
    <details className="accordion mb-10 rounded-xl border border-border bg-card px-4 xl:hidden">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">On this page</summary>
      <ul className="pb-4 text-sm">
        {toc.map((item) => (
          <li key={item.url}>
            <a href={item.url} className={cn('block py-2 leading-snug text-muted-foreground', item.depth > 2 && 'pl-4')}>
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  DOCS_TABS,
  activeTabForPath,
  classifyTree,
} from '@/lib/docs-tabs'
import type { Root } from 'fumadocs-core/page-tree'
import { useMemo } from 'react'

interface DocsTabsProps {
  tree: Root
}

/** The parts of the docs, in the header. On small screens they are in the menu instead. */
export function DocsTabs({ tree }: DocsTabsProps) {
  const pathname = usePathname()
  const classification = useMemo(() => classifyTree(tree), [tree])
  const active = activeTabForPath(classification, pathname)

  return (
    <nav aria-label="Documentation sections" className="hidden self-stretch lg:block">
      <ul className="slider slider-line flex h-16 items-stretch">
        {DOCS_TABS.map((tab) => (
          <li key={tab.id}>
            <Link
              href={tab.defaultUrl}
              aria-current={active === tab.id ? 'page' : undefined}
              className={cn(
                'flex h-full items-center px-3.5 text-[0.9375rem] transition-colors',
                active === tab.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useMemo } from 'react'
import { cn } from '@/lib/utils'
import { getPageIcon } from '@/lib/page-icons'
import { QuickLinks } from './quick-links'
import {
  activeTabForPath,
  classifyTree,
  filterTreeByTab,
  menuLabel,
} from '@/lib/docs-tabs'
import type { Node, Root } from 'fumadocs-core/page-tree'

interface DocsSidebarProps {
  tree: Root
}

export function DocsSidebar({ tree }: DocsSidebarProps) {
  const pathname = usePathname()
  const classification = useMemo(() => classifyTree(tree), [tree])
  const activeTab = activeTabForPath(classification, pathname)
  const visibleNodes = useMemo(
    () => filterTreeByTab(tree, activeTab),
    [tree, activeTab],
  )

  // The home page lists every page itself, and has better uses for the width.
  if (pathname === '/docs') return null

  return (
    <aside className="hidden w-60 shrink-0 lg:block">
      <nav aria-label="Pages" className="quiet-scroll sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto pt-10 pr-3 pb-16">
        <SidebarNodes nodes={visibleNodes} pathname={pathname} level={0} />

        <div className="mt-8 border-t border-border pt-5">
          <QuickLinks variant="desktop" />
        </div>
      </nav>
    </aside>
  )
}

interface SidebarNodesProps {
  nodes: Node[]
  pathname: string
  level: number
}

function SidebarNodes({ nodes, pathname, level }: SidebarNodesProps) {
  return (
    <ul className="slider slider-pill">
      {nodes.map((node, index) => (
        <SidebarNode key={index} node={node} pathname={pathname} level={level} />
      ))}
    </ul>
  )
}

interface SidebarNodeProps {
  node: Node
  pathname: string
  level: number
}

function SidebarNode({ node, pathname, level }: SidebarNodeProps) {
  if (node.type === 'separator') {
    return (
      <li className="list-none px-2.5 pt-7 pb-2 text-sm font-medium text-foreground first:pt-0">{node.name}</li>
    )
  }

  if (node.type === 'folder') {
    // A folder of folders is the whole tab, whose name is in the header already.
    if (node.children.every((child) => child.type === 'folder')) {
      return node.children.map((child, index) => <SidebarNode key={index} node={child} pathname={pathname} level={level} />)
    }
    return (
      <li className="list-none">
        <span className="block px-2.5 pt-7 pb-2 text-sm font-medium text-foreground">{node.name}</span>
        {node.children && (
          <ul>
            {node.children.map((child, index) => (
              <SidebarNode key={index} node={child} pathname={pathname} level={level + 1} />
            ))}
          </ul>
        )}
      </li>
    )
  }

  const isActive = pathname === node.url
  const PageIcon = getPageIcon(node.url)

  return (
    <li className="list-none">
      <Link
        href={node.url}
        aria-current={isActive ? 'page' : undefined}
        className={cn(
          'flex min-h-8 items-center gap-2.5 rounded-lg px-2.5 py-1 text-sm transition-colors',
          isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <PageIcon
          aria-hidden="true"
          className={cn(
            'size-4 shrink-0 transition-colors',
            isActive ? 'text-[var(--accent)]' : 'text-muted-foreground/70',
          )}
        />
        <span>{menuLabel(node)}</span>
      </Link>
    </li>
  )
}

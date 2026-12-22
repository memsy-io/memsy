'use client'

import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { siteConfig } from '@/lib/theme-config'

const LINKS = [
  { label: 'Console', href: 'https://app.memsy.io' },
  { label: 'GitHub', href: siteConfig.links.github },
  { label: 'Support', href: siteConfig.links.support },
]

/** Mobile rows need bigger tap targets. */
export function QuickLinks({ variant = 'desktop' }: { variant?: 'desktop' | 'mobile' }) {
  return (
    <ul>
      {LINKS.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            {...(link.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
            className={cn(
              'flex items-center gap-1.5 rounded-lg text-sm text-muted-foreground transition-colors hover:text-foreground',
              variant === 'desktop' ? 'min-h-8 px-2.5' : 'min-h-11 px-2',
            )}
          >
            {link.label}
            <ArrowUpRight aria-hidden="true" className="size-3.5 opacity-60" />
          </a>
        </li>
      ))}
    </ul>
  )
}

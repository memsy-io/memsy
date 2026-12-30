import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface PagerLink {
  name: string
  url: string
  description?: string
}

export function DocsPager({ previous, next }: { previous?: PagerLink; next?: PagerLink }) {
  if (!previous && !next) return null

  return (
    <nav aria-label="Next and previous page" className="mt-20 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
      {previous && <PagerCard {...previous} label="Previous page" />}
      {next && <PagerCard {...next} label="Next page" forward />}
    </nav>
  )
}

function PagerCard({ name, url, description, label, forward }: PagerLink & { label: string; forward?: boolean }) {
  const Arrow = forward ? ArrowRight : ArrowLeft
  return (
    <Link
      href={url}
      className={cn(
        'group flex items-center gap-4 rounded-xl border border-border bg-card p-5 transition-colors duration-200 hover:border-foreground/25',
        forward && 'flex-row-reverse text-right sm:col-start-2',
      )}
    >
      <Arrow
        aria-hidden="true"
        className={cn(
          'size-5 shrink-0 text-muted-foreground transition-[translate,color] duration-200 group-hover:text-foreground',
          forward ? 'group-hover:translate-x-1' : 'group-hover:-translate-x-1',
        )}
      />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">
          <span className="sr-only">{label}: </span>
          {name}
        </span>
        {description && <span className="mt-1 line-clamp-2 block text-sm text-muted-foreground">{description}</span>}
      </span>
    </Link>
  )
}

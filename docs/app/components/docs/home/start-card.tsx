import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AgentsArt, AppArt, StudioArt, ToolsArt } from './art'

const ART = {
  app: { Picture: AppArt, className: 'lg:col-span-7' },
  agents: { Picture: AgentsArt, className: 'lg:col-span-5' },
  tools: { Picture: ToolsArt, className: 'lg:col-span-5' },
  studio: { Picture: StudioArt, className: 'lg:col-span-7' },
}

export function StartCards({ children }: { children: React.ReactNode }) {
  return <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-12">{children}</div>
}

interface StartCardProps {
  title: string
  href: string
  art: keyof typeof ART
  children: React.ReactNode
}

/** A way into the docs, with a picture of what comes out at the other end. */
export function StartCard({ title, href, art, children }: StartCardProps) {
  const { Picture, className } = ART[art]
  return (
    <Link
      href={href}
      className={cn(
        'start-card group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors duration-300 hover:border-foreground/20',
        className,
      )}
    >
      <div aria-hidden="true" className="@container relative h-52 overflow-hidden">
        <Picture />
      </div>
      <div className="flex flex-1 items-end justify-between gap-6 p-6 pt-5">
        <div>
          <h3 className="text-lg font-medium tracking-[-0.015em]">{title}</h3>
          <div className="mt-1.5 max-w-[48ch] text-[0.9375rem] text-muted-foreground [&_p]:leading-relaxed [&_p]:text-inherit">{children}</div>
        </div>
        <ArrowRight
          aria-hidden="true"
          className="mb-1 size-5 shrink-0 text-muted-foreground transition-[translate,color] duration-300 group-hover:translate-x-1 group-hover:text-foreground"
        />
      </div>
    </Link>
  )
}

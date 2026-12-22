import { ChevronDown } from 'lucide-react'

export function AccordionGroup({ children }: { children: React.ReactNode }) {
  return <div className="my-6 divide-y divide-border border-y border-border">{children}</div>
}

interface AccordionProps {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}

/** A native disclosure, so the browser's own search finds and opens an answer. */
export function Accordion({ title, children, defaultOpen = false }: AccordionProps) {
  return (
    <details open={defaultOpen} className="group/answer accordion">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium text-foreground transition-colors hover:text-[var(--accent)] [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open/answer:rotate-180"
        />
      </summary>
      <div className="pb-5 text-body [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{children}</div>
    </details>
  )
}

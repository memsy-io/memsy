import { stepId } from '@/lib/toc'

export function Steps({ children }: { children: React.ReactNode }) {
  return <ol className="steps my-10 list-none p-0">{children}</ol>
}

interface StepProps {
  title: string
  children: React.ReactNode
}

/** The line beside the steps fills in the logo's colours as the reader gets there. See globals.css. */
export function Step({ title, children }: StepProps) {
  return (
    <li id={stepId(title)} className="step relative m-0 scroll-m-24 pb-10 pl-12 last:pb-0">
      <h3 className="mb-3 pt-1 text-lg leading-tight font-medium tracking-[-0.015em] text-foreground">{title}</h3>
      <div className="leading-relaxed text-body [&>*:last-child]:mb-0">{children}</div>
    </li>
  )
}

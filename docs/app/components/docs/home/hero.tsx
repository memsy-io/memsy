import Link from 'next/link'
import { InstallCommand } from './install-command'

export function Hero() {
  return (
    <div className="grid items-end gap-x-16 gap-y-6 pt-8 pb-8 lg:grid-cols-[1.15fr_1fr] lg:pt-9 lg:pb-7">
      <h1 className="max-w-[14ch] text-[clamp(2.5rem,4.6vw,4rem)] leading-[1] font-medium tracking-[-0.045em] text-balance">
        Memory your agents can share
      </h1>
      <div className="min-w-0">
        <p className="max-w-[52ch] text-lg leading-relaxed text-body text-pretty">
          Memsy remembers what people tell your app. Later it gives that back, to the same person or to everyone in
          their role, team or org.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/docs/quickstart"
            className="inline-flex min-h-11 items-center rounded-full bg-foreground px-6 font-medium text-background transition-[scale,opacity] duration-150 hover:opacity-90 active:scale-[0.98]"
          >
            Start the quickstart
          </Link>
          <InstallCommand />
        </div>
      </div>
    </div>
  )
}

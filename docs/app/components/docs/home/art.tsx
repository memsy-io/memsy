import Image from 'next/image'
import { useId } from 'react'
import { siteConfig } from '@/lib/theme-config'
import { ConnectorLogo } from './connector-logo'

/**
 * The pictures on the start cards. Threads are drawn in the logo's colours and
 * a light runs along them while the card is pointed at or focused.
 */
function Threads({ paths, viewBox }: { paths: string[]; viewBox: string }) {
  const id = useId()
  return (
    <svg viewBox={viewBox} fill="none" strokeLinecap="round" className="absolute inset-0 size-full">
      <linearGradient id={id} x1="0" x2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#ff1f78" />
        <stop offset="0.3" stopColor="#47c23c" />
        <stop offset="0.6" stopColor="#3b6dff" />
        <stop offset="1" stopColor="#ff5a1f" />
      </linearGradient>
      {/* One path for all, so that the colours run across the whole picture. */}
      <path d={paths.join(' ')} stroke={`url(#${id})`} strokeWidth="1.5" opacity="0.8" />
      {paths.map((d, i) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          strokeWidth="2"
          className="start-light stroke-foreground"
          style={{ animationDelay: `${(i * 0.37) % 1.4}s` }}
        />
      ))}
    </svg>
  )
}

function Mark({ className = '' }: { className?: string }) {
  return (
    <span className={`absolute grid h-14 w-[4.5rem] place-items-center rounded-2xl border border-border bg-background ${className}`}>
      <Image src={siteConfig.logo.src} alt="" width={siteConfig.logo.width} height={siteConfig.logo.height} />
    </span>
  )
}

/** Tiles in a row, with a thread from each one to the mark at the other side. */
function Gathering({ tiles, step }: { tiles: React.ReactNode[]; step: number }) {
  const at = (i: number) => 240 + (i - (tiles.length - 1) / 2) * step
  return (
    <div className="absolute top-0 left-1/2 h-52 w-[480px] origin-top -translate-x-1/2 @max-[30rem]:top-6 @max-[30rem]:scale-[0.72]">
      <Threads
        viewBox="0 0 480 208"
        paths={tiles.flatMap((_, i) =>
          [-4, 0, 4].map((d) => `M${at(i) + d} 74 C ${at(i) + d} 118, ${240 + d * 2.5} 100, ${240 + d * 2.5} 146`),
        )}
      />
      {tiles.map((tile, i) => (
        <span
          key={i}
          style={{ left: at(i), top: 28 }}
          className="absolute grid h-12 min-w-12 -translate-x-1/2 place-items-center rounded-xl border border-border bg-background px-3 text-foreground"
        >
          {tile}
        </span>
      ))}
      <Mark className="bottom-3 left-1/2 -translate-x-1/2" />
    </div>
  )
}

export function AgentsArt() {
  return (
    <Gathering
      step={110}
      tiles={['claude', 'codex', 'hermes', 'openclaw'].map((command) => (
        <span key={command} className="font-mono text-[0.8125rem] whitespace-nowrap">
          <span className="text-muted-foreground">$ </span>
          {command}
        </span>
      ))}
    />
  )
}

export function ToolsArt() {
  return (
    <Gathering
      step={66}
      tiles={(['slack', 'notion', 'google_drive', 'github', 'onedrive', 's3'] as const).map((name) => (
        <ConnectorLogo key={name} provider={name} size={24} />
      ))}
    />
  )
}

/** A question to an app, answered with something a colleague said. */
export function AppArt() {
  return (
    <div className="absolute inset-0 mx-auto flex max-w-lg flex-col justify-center gap-3 px-6 text-[0.9375rem] leading-snug">
      <p className="self-end rounded-2xl rounded-br-md bg-foreground/[0.08] px-4 py-2.5">Can I refund $640?</p>
      <div className="flex items-end gap-3 self-start">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-background">
          <Image src={siteConfig.logo.src} alt="" width={20} height={14} />
        </span>
        <p className="max-w-[34ch] rounded-2xl rounded-bl-md border border-border bg-background px-4 py-2.5">
          <span className="start-mark">Not on your own.</span> Refunds over $500 must be approved by a manager.
        </p>
      </div>
      <p className="pl-12 text-[0.8125rem]">
        <span className="start-mark">Learned from Mia and Owen</span>
      </p>
    </div>
  )
}

/** Notes, and the one line in them worth keeping. */
export function StudioArt() {
  return (
    <div className="absolute inset-0 mx-auto grid max-w-2xl grid-cols-[1fr_auto] items-center gap-6 px-6 sm:grid-cols-[1.15fr_1fr]">
      <div className="rounded-xl border border-border bg-background p-4 text-[0.8125rem] leading-relaxed text-muted-foreground">
        Thanks all, good call today. <span className="start-mark text-foreground">Acme renews in March</span>, so let&apos;s
        have the quote ready. Priya is out on Friday. Talk next week!
      </div>
      <div className="space-y-2.5 max-sm:hidden">
        <p className="spectrum-edge relative rounded-xl bg-background px-4 py-3 text-[0.9375rem] font-medium">
          Acme renews in March.
        </p>
        <p className="px-4 text-[0.8125rem] text-muted-foreground">Kept from your notes</p>
      </div>
    </div>
  )
}

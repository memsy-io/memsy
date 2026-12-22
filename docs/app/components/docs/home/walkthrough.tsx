'use client'

import { Children, useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Strands, type Stage } from './strands'

/** The people in the sample, saying what the code beside them sends. */
export const STORY = {
  mia: 'Refunds over $500 need a manager.',
  owen: 'A manager signs off refunds over $500.',
  jules: 'Can I refund $640?',
  memory: 'Refunds over $500 need a manager\u2019s approval.',
}

const STEPS = [
  { title: 'Mia tells your app a rule', part: 'mia' },
  { title: 'Owen says the same', part: 'owen' },
  { title: 'Jules asks', part: 'ask' },
]
/** How long each stage lasts. The last one is the finished picture. */
const LASTS = [1300, 1700, 1300, 2300, 2500, 6000]

/**
 * The first sample of the docs, playing itself. The code comes from the page;
 * this adds who is speaking, what Memsy keeps, and which lines are running.
 */
export function Walkthrough({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<Stage>(5)
  const [playing, setPlaying] = useState(false)
  const [pointed, setPointed] = useState(false)
  const [focused, setFocused] = useState(false)
  const [seen, setSeen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const [send, ask] = Children.toArray(children).filter((child) => typeof child !== 'string')

  useEffect(() => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true)
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.3 })
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])

  const held = pointed || focused

  // A step that was picked by hand still runs to its end. Then it waits.
  const running = playing || stage % 2 === 0
  useEffect(() => {
    if (!running || !seen || (held && playing)) return
    const timer = setTimeout(() => setStage(((stage + 1) % 6) as Stage), LASTS[stage])
    return () => clearTimeout(timer)
  }, [running, playing, held, seen, stage])

  const step = Math.floor(stage / 2)
  const shared = stage >= 3

  return (
    <div
      ref={box}
      // Reading the code should not be a race: all lines are clear while someone points at it.
      data-step={playing && !held && stage < 5 ? STEPS[step].part : undefined}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPointed(true)}
      onPointerLeave={() => setPointed(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
      className="walkthrough relative"
    >
      <Strands stage={stage} playing={playing && seen} />

      <div className="relative grid grid-cols-1 gap-y-8 lg:grid-cols-6 lg:gap-y-5">
        <div className="lg:col-span-3">{send}</div>

        <div className="space-y-3 lg:col-span-2 lg:row-start-2">
          <Voice name="Mia" colour="#ff3d7f" on={stage <= 1 || stage === 5} said={STORY.mia} />
          <Voice name="Owen" colour="#3fbf3a" on={stage === 2 || stage === 3 || stage === 5} said={STORY.owen} />
        </div>

        <div className="lg:col-span-2 lg:row-start-2">
          <Memory state={shared ? 'shared' : stage >= 1 ? 'personal' : 'empty'} />
        </div>

        <div className="lg:col-span-3 lg:col-start-4 lg:row-start-1">{ask}</div>

        <div className="space-y-3 lg:col-span-2 lg:row-start-2">
          <Voice name="Jules" colour="#ff7233" on={stage >= 4} said={STORY.jules} end />
          <p
            className={cn(
              'pl-11 text-[0.9375rem] leading-snug text-foreground transition-[opacity,translate] duration-500 lg:pr-11 lg:pl-0 lg:text-right',
              stage < 5 && 'translate-y-1 opacity-0',
            )}
          >
            {STORY.memory}
          </p>
        </div>
      </div>

      <div className="relative mt-8 flex flex-wrap items-center justify-center gap-x-1 gap-y-2 lg:mt-6">
        {STEPS.map((item, i) => (
          <button
            key={item.part}
            type="button"
            aria-pressed={i === step}
            onClick={() => {
              setPlaying(false)
              setStage((i * 2) as Stage)
            }}
            className={cn(
              'min-h-10 cursor-pointer rounded-full px-4 text-sm transition-colors duration-300',
              i === step ? 'bg-foreground/[0.07] text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {item.title}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            if (!playing) setStage(0)
            setPlaying(!playing)
            // The pointer is on the example, which would hold it. This says to go on.
            setPointed(false)
            setFocused(false)
          }}
          aria-label={playing ? 'Pause the example' : 'Play the example'}
          className="grid size-10 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground motion-reduce:hidden"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      </div>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        Sped up. In your app, sharing with a role runs about once an hour.
      </p>
    </div>
  )
}

/** One of the two arches: a heading, and the code that stands inside. */
export function Arch({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section data-arch className="relative h-full pt-14 pb-2 lg:px-[4.25rem] lg:pt-[4.25rem] lg:pb-7">
      <h2 className="mb-3.5 text-center text-xl font-medium tracking-[-0.02em] lg:text-[1.375rem]">{title}</h2>
      {children}
    </section>
  )
}

interface VoiceProps {
  name: string
  colour: string
  on: boolean
  said: string
  /** Stands under the last leg, so it lines up on the right. */
  end?: boolean
}

function Voice({ name, colour, on, said, end }: VoiceProps) {
  return (
    <p className={cn('flex gap-3 transition-opacity duration-500', !on && 'opacity-70', end && 'lg:flex-row-reverse lg:text-right')}>
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-full text-[0.8125rem] font-semibold"
        style={{ background: `color-mix(in oklab, ${colour} 20%, var(--background))`, boxShadow: `inset 0 0 0 1.5px ${colour}` }}
      >
        {name[0]}
      </span>
      <span className="text-[0.9375rem] leading-snug">
        <span className="block text-muted-foreground">{name}, in Support</span>
        <span className="text-foreground">{said}</span>
      </span>
    </p>
  )
}

function Memory({ state }: { state: 'empty' | 'personal' | 'shared' }) {
  const shared = state === 'shared'
  return (
    <div
      className={cn(
        'relative min-h-[7.25rem] rounded-2xl bg-card p-5 text-center transition-shadow duration-500',
        shared ? 'spectrum-edge' : 'shadow-[inset_0_0_0_1px_var(--border)]',
      )}
    >
      <p className="text-sm text-muted-foreground">
        {shared ? 'Everyone in Support knows' : state === 'personal' ? 'Only Mia knows' : 'Memsy knows nothing yet'}
      </p>
      <p
        className={cn(
          'mt-2 text-lg leading-snug font-medium tracking-[-0.015em] text-balance transition-[opacity,filter] duration-500',
          state === 'empty' && 'opacity-0 blur-sm',
        )}
      >
        {STORY.memory}
      </p>
    </div>
  )
}

'use client'

import { Children, Fragment, useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { cn } from '@/lib/utils'

/** The people in the sample, saying what the code below them sends. */
export const STORY = {
  mia: 'Refunds over $500 are approved by a manager.',
  owen: 'Get refunds over $500 approved by a manager.',
  jules: 'Can I refund $640?',
  memory: 'Refunds over $500 must be approved by a manager.',
}

/** What is happening. In even stages someone speaks, in odd ones Memsy or the app has reacted. */
type Stage = 0 | 1 | 2 | 3 | 4 | 5
const LAST: Stage = 5
/** How long each stage lasts. The last one is the finished picture. */
const LASTS = [1700, 2300, 1900, 3200, 1900, 7000]

const STEPS = [
  { title: 'People tell your app things', from: 0, column: 'lg:col-start-1' },
  { title: 'Memsy remembers it', from: 1, column: 'lg:col-start-3' },
  { title: 'Your app knows it for everyone', from: 4, column: 'lg:col-start-5' },
] as const
/** The step that is happening in each stage, and the part of the code that does it. */
const STEP_OF = [0, 1, 0, 1, 2, 2]
const CODE_OF = ['mia', 'mia', 'owen', 'owen', 'ask', undefined]

const SUPPORT = [
  { name: 'Mia', colour: '#ff3d7f' },
  { name: 'Owen', colour: '#3fbf3a' },
  { name: 'Jules', colour: '#ff7233' },
  { name: 'Ana', colour: '#2f6bff' },
  { name: 'Tom', colour: '#e0a21c' },
]
const [MIA, OWEN, JULES] = SUPPORT

/**
 * What Memsy does, told as a short story that plays itself, with the code for it
 * underneath. The code comes from the page. All of it is there without scripts,
 * and stays still for people who prefer that.
 */
export function Walkthrough({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<Stage>(LAST)
  const [playing, setPlaying] = useState(false)
  const [pointed, setPointed] = useState(false)
  const [focused, setFocused] = useState(false)
  const [seen, setSeen] = useState(false)
  const story = useRef<HTMLOListElement>(null)
  const calls = Children.toArray(children).filter((child) => typeof child !== 'string')

  useEffect(() => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true)
    const watch = new IntersectionObserver((entries) => setSeen(entries.at(-1)!.isIntersecting), { threshold: 0.3 })
    watch.observe(story.current!)
    return () => watch.disconnect()
  }, [])

  // Reading should not be a race: the story waits while someone points at it.
  const held = pointed || focused
  useEffect(() => {
    if (!playing || !seen || held) return
    const timer = setTimeout(() => setStage(((stage + 1) % 6) as Stage), LASTS[stage])
    return () => clearTimeout(timer)
  }, [playing, held, seen, stage])

  const shared = stage >= 3
  const step = playing ? STEP_OF[stage] : undefined

  return (
    <div
      data-step={playing && !held ? CODE_OF[stage] : undefined}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPointed(true)}
      onPointerLeave={() => setPointed(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
      className="walkthrough mt-6 lg:mt-10"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[clamp(1.5rem,2.2vw,1.875rem)] leading-tight font-medium tracking-[-0.03em]">
          Two people say it, the whole role knows it
        </h2>
        <button
          type="button"
          onClick={() => {
            if (!playing) setStage(0)
            setPlaying(!playing)
            // The pointer is on the story, which would hold it. This says to go on.
            setPointed(false)
            setFocused(false)
          }}
          aria-label={playing ? 'Pause the story' : 'Play the story'}
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground motion-reduce:hidden"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      </div>

      <ol ref={story} className="mt-7 grid lg:grid-cols-[minmax(0,1fr)_2.75rem_minmax(0,1fr)_2.75rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        {STEPS.map(({ title, from, column }, i) => (
          <Fragment key={title}>
            {i > 0 && <Way on={stage >= from} className={i === 1 ? 'lg:col-start-2' : 'lg:col-start-4'} />}
            {/* The headings share one row and the boxes the next, however long a heading gets. */}
            <li className={cn('grid min-w-0 gap-y-3.5 lg:row-span-2 lg:row-start-1 lg:grid-rows-subgrid', column)}>
              <h3 className="flex items-center gap-3 text-lg leading-snug font-medium tracking-[-0.015em]">
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-full text-sm transition-colors duration-500',
                    step === i ? 'bg-foreground text-background' : 'bg-foreground/[0.08] text-body',
                  )}
                >
                  {i + 1}
                </span>
                {title}
              </h3>
              <div
                className={cn(
                  'flex min-w-0 flex-col gap-4 rounded-2xl bg-card p-5 transition-shadow duration-500 lg:p-6',
                  step === i
                    ? 'shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--foreground)_38%,transparent)]'
                    : 'shadow-[inset_0_0_0_1px_var(--border)]',
                )}
              >
                {i === 0 && (
                  <>
                    <Says who={MIA} on={stage >= 0}>{STORY.mia}</Says>
                    <Says who={OWEN} on={stage >= 2}>{STORY.owen}</Says>
                    <Note on={stage >= 2}>In two separate chats, in their own words.</Note>
                  </>
                )}
                {i === 1 && <Memory state={shared ? 'shared' : stage >= 1 ? 'personal' : 'empty'} />}
                {i === 2 && (
                  <>
                    <Says who={JULES} on={stage >= 4}>{STORY.jules}</Says>
                    <Answer state={stage === LAST ? 'said' : stage === 4 ? 'thinking' : 'none'} />
                    <Note on={stage === LAST}>Nobody ever told Jules the rule. Your app knew it.</Note>
                  </>
                )}
              </div>
            </li>
          </Fragment>
        ))}
      </ol>

      <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 lg:mt-14 lg:grid-cols-2 lg:gap-y-0">{calls}</div>
    </div>
  )
}

/** One call to Memsy: when to make it, in words, and then the code. Side by side, each part lines up with its neighbour's. */
export function Call({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="call min-w-0 lg:row-span-3 lg:grid lg:grid-rows-subgrid [&>p]:mt-1.5 [&>p]:mb-4">
      <h3 className="text-xl font-medium tracking-[-0.02em]">{title}</h3>
      {children}
    </section>
  )
}

type Person = (typeof SUPPORT)[number]

function Face({ who, on = true, small }: { who: Person; on?: boolean; small?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-semibold transition-[opacity,filter] duration-500',
        small ? 'size-8 text-xs' : 'size-9 text-sm',
        !on && 'opacity-35 grayscale',
      )}
      style={{ background: `color-mix(in oklab, ${who.colour} 20%, var(--background))`, boxShadow: `inset 0 0 0 1.5px ${who.colour}` }}
    >
      {who.name[0]}
    </span>
  )
}

/** Things that have not happened yet keep their place, so nothing moves when they do. */
const later = (on: boolean) => cn('transition-[opacity,translate] duration-500', !on && 'translate-y-1.5 opacity-0')

function Says({ who, on, children }: { who: Person; on: boolean; children: React.ReactNode }) {
  return (
    <div className={cn('flex gap-3', later(on))}>
      <Face who={who} />
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{who.name}, in Support</p>
        <p className="mt-1 w-fit rounded-2xl rounded-tl-md bg-foreground/[0.06] px-3.5 py-2 leading-snug text-foreground">{children}</p>
      </div>
    </div>
  )
}

function Answer({ state }: { state: 'none' | 'thinking' | 'said' }) {
  return (
    <div className={cn('ml-12', later(state !== 'none'))}>
      <p className="text-right text-sm text-muted-foreground">Your app</p>
      <p className="relative mt-1 ml-auto w-fit rounded-2xl rounded-tr-md bg-foreground px-3.5 py-2 leading-snug text-background">
        <span className={cn('transition-opacity duration-500', state !== 'said' && 'opacity-0')}>
          Not on your own. {STORY.memory}
        </span>
        <span
          aria-hidden="true"
          className={cn('typing absolute inset-0 flex items-center gap-1.5 px-4 transition-opacity duration-300', state !== 'thinking' && 'opacity-0')}
        >
          <i /><i /><i />
        </span>
      </p>
    </div>
  )
}

/** The one thing Memsy keeps, and who gets to know it. */
function Memory({ state }: { state: 'empty' | 'personal' | 'shared' }) {
  const shared = state === 'shared'
  return (
    <>
      <p
        className={cn(
          'relative grid min-h-[5.5rem] place-items-center rounded-xl px-4 py-4 text-center text-lg leading-snug font-medium tracking-[-0.015em] text-balance transition-shadow duration-500',
          shared ? 'spectrum-edge' : 'shadow-[inset_0_0_0_1px_var(--border)]',
        )}
      >
        <span className={cn('transition-[opacity,filter] duration-500', state === 'empty' && 'opacity-0 blur-sm')}>{STORY.memory}</span>
      </p>
      <div>
        <p className="text-sm text-muted-foreground">
          {shared ? 'Everyone in Support knows it' : state === 'personal' ? 'Only Mia knows it' : 'Nobody knows it yet'}
        </p>
        <div className="mt-2 flex gap-2">
          {SUPPORT.map((who) => (
            <Face key={who.name} who={who} small on={shared || (state === 'personal' && who === MIA)} />
          ))}
        </div>
      </div>
      {/* Both take the same place, so the card keeps its height when one replaces the other. */}
      <div className="mt-auto grid [&>*]:col-start-1 [&>*]:row-start-1">
        <Note on={state === 'personal'} hidden>
          One person is not enough to share it.
        </Note>
        <Note on={shared}>
          Two people in Support said the same thing, so Memsy shares it with the role. That runs about once an hour.
        </Note>
      </div>
    </>
  )
}

function Note({ on, hidden, children }: { on: boolean; hidden?: boolean; children: React.ReactNode }) {
  return (
    <p
      aria-hidden={hidden}
      className={cn('mt-auto pt-1 text-[0.9375rem] leading-snug text-pretty text-muted-foreground transition-opacity duration-500', !on && 'opacity-0')}
    >
      {children}
    </p>
  )
}

/** The way from one step to the next: across on wide screens, down on narrow ones. */
function Way({ on, className }: { on: boolean; className: string }) {
  return (
    <li aria-hidden="true" className={cn('grid h-12 place-items-center text-muted-foreground lg:row-start-2 lg:h-auto', className)}>
      <svg
        viewBox="0 0 24 24"
        className={cn('size-5 rotate-90 transition-opacity duration-500 lg:rotate-0', !on && 'opacity-30')}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 12h15M13 6l6 6-6 6" />
      </svg>
    </li>
  )
}

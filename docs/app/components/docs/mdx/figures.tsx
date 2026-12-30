import Image from 'next/image'
import { siteConfig } from '@/lib/theme-config'

const SPECTRUM = (
  <>
    <stop stopColor="#ff1f78" />
    <stop offset="0.3" stopColor="#e88a1a" />
    <stop offset="0.55" stopColor="#47c23c" />
    <stop offset="0.8" stopColor="#3b6dff" />
    <stop offset="1" stopColor="#8a5bff" />
  </>
)

/** Two people make a role, three roles a team, five teams the org: thirty threads that become one. */
export function SharingTree() {
  const mean = (of: number[]) => of.reduce((a, b) => a + b, 0) / of.length
  const merge = (of: number[], size: number) =>
    Array.from({ length: of.length / size }, (_, i) => mean(of.slice(i * size, (i + 1) * size)))

  const people = Array.from({ length: 30 }, (_, i) => 10 + i * 8 + Math.floor(i / 2) * 2 + Math.floor(i / 6) * 8)
  const roles = merge(people, 2)
  const teams = merge(roles, 3)
  const org = merge(teams, 5)
  const height = people[29] + 10
  const stations = [
    { x: 8, ys: people, r: 3 },
    { x: 240, ys: roles, r: 4 },
    { x: 474, ys: teams, r: 6 },
    { x: 704, ys: org, r: 11 },
  ]
  const threads = stations.slice(0, 3).flatMap(({ x, ys }, s) => {
    const next = stations[s + 1]
    const size = ys.length / next.ys.length
    return ys.map((y, i) => {
      const to = next.ys[Math.floor(i / size)]
      const half = (next.x - x) / 2
      return { d: `M${x} ${y} C ${x + half} ${y}, ${next.x - half} ${to}, ${next.x} ${to}`, width: 1.1 + s * 0.8, stage: s }
    })
  })

  return (
    <figure className="figure my-8 rounded-2xl border border-border bg-card p-5 sm:p-7">
      <svg viewBox={`0 0 720 ${height}`} fill="none" aria-hidden="true" className="w-full">
        <linearGradient id="sharing" x1="0" x2="0" y1="0" y2={height} gradientUnits="userSpaceOnUse">
          {SPECTRUM}
        </linearGradient>
        <g stroke="url(#sharing)" strokeLinecap="round">
          {threads.map((thread) => (
            <path key={thread.d} d={thread.d} pathLength={1} strokeWidth={thread.width} className={`thread thread-${thread.stage}`} />
          ))}
        </g>
        <g fill="url(#sharing)">
          {stations.slice(0, 3).flatMap(({ x, ys, r }) => ys.map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />))}
        </g>
        <circle cx={704} cy={org[0]} r={11} className="fill-foreground" />
      </svg>
      <figcaption className="mt-5 grid grid-cols-4 gap-3 text-xs leading-snug text-muted-foreground sm:text-sm">
        <span>
          <strong className="block font-medium text-foreground">People (actors)</strong> Each says it in their own words
        </span>
        <span className="text-center">
          <strong className="block font-medium text-foreground">Role</strong> 2 of its people on one team said it
        </span>
        <span className="text-center">
          <strong className="block font-medium text-foreground">Team</strong> 3 of its roles know it
        </span>
        <span className="text-right">
          <strong className="block font-medium text-foreground">Org</strong> 5 of its teams know it
        </span>
      </figcaption>
    </figure>
  )
}

const EVENTS = [
  { kind: 'user_message', content: 'I prefer dark mode in all apps.' },
  { kind: 'assistant_message', content: 'Got it. Dark mode by default.' },
  { kind: 'user_message', content: 'Thanks!' },
]

/** Many events go in, the few things worth knowing come out. */
export function EventFlow() {
  return (
    <figure className="figure my-8 grid items-center gap-x-0 gap-y-3 rounded-2xl border border-border bg-card p-5 sm:grid-cols-[1fr_9rem_1fr] sm:p-7">
      <ul className="m-0 list-none space-y-2.5 p-0">
        {EVENTS.map((event) => (
          <li key={event.content} className="m-0 rounded-xl border border-border bg-background px-4 py-2.5">
            <span className="block font-mono text-xs text-muted-foreground">{event.kind}</span>
            <span className="text-[0.9375rem] leading-snug text-foreground">{event.content}</span>
          </li>
        ))}
      </ul>
      <div className="relative h-24 sm:h-full">
        <svg
          viewBox="0 0 144 200"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 hidden size-full sm:block"
        >
          <linearGradient id="flow" x1="0" x2="144" y1="0" y2="0" gradientUnits="userSpaceOnUse">
            {SPECTRUM}
          </linearGradient>
          <g stroke="url(#flow)" strokeWidth="1.5">
            {[32, 100, 168].flatMap((y) =>
              [-3, 0, 3].map((d) => (
                <path key={y + d} d={`M0 ${y + d} C 40 ${y + d}, 36 ${100 + d}, 72 ${100 + d}`} vectorEffect="non-scaling-stroke" />
              )),
            )}
            {[-3, 0, 3].map((d) => (
              <path key={d} d={`M72 ${100 + d} H144`} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        </svg>
        <span className="absolute top-1/2 left-1/2 grid h-14 w-[4.5rem] -translate-1/2 place-items-center rounded-2xl border border-border bg-background">
          <Image src={siteConfig.logo.src} alt="Memsy" width={siteConfig.logo.width} height={siteConfig.logo.height} className="m-0" />
        </span>
      </div>
      <div className="spectrum-edge relative rounded-xl bg-background px-4 py-3">
        <span className="block font-mono text-xs text-muted-foreground">memory</span>
        <span className="font-medium text-foreground">User prefers dark mode across apps.</span>
      </div>
    </figure>
  )
}

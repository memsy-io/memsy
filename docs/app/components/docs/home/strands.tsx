'use client'

import { useEffect, useRef } from 'react'

/** What is happening in the walkthrough. Even stages move, odd ones rest. */
export type Stage = 0 | 1 | 2 | 3 | 4 | 5

const LANES = 14
const POINTS = 110
/** The logo, left to right: one arch from pink to green, the other from blue to red. */
const ARCHES = [
  [[0, '#ff1f78'], [0.45, '#e0209a'], [0.74, '#47c23c'], [1, '#a2d62e']],
  [[0, '#6fce36'], [0.16, '#2f6bff'], [0.55, '#4d74ff'], [0.8, '#ff9d1f'], [1, '#ff4a17']],
] as const

type Box = { x0: number; x1: number; top: number; bottom: number }

const ease = (x: number) => 1 - (1 - Math.min(Math.max(x, 0), 1)) ** 3
const inOut = (x: number) => ((x = Math.min(Math.max(x, 0), 1)), x * x * (3 - 2 * x))

/** One arch as points from its left foot to its right one, evenly spaced along the way. */
function centreLine({ x0, x1, top, bottom }: Box, leg: number): Float32Array {
  const rx = (x1 - x0) / 2 - leg / 2
  const ry = Math.min(rx * 0.62, (bottom - top) * 0.62)
  const [cx, cy] = [(x0 + x1) / 2, top + leg / 2 + ry]
  const raw: Array<[number, number]> = [[cx - rx, bottom]]
  for (let i = 0; i <= 90; i++) {
    const a = Math.PI * (1 - i / 90)
    // Slightly squarer than an ellipse, so that what stands inside has room.
    const [c, s] = [Math.cos(a), Math.sin(a)]
    raw.push([cx + rx * Math.sign(c) * Math.abs(c) ** 0.86, cy - ry * s ** 0.86])
  }
  raw.push([cx + rx, bottom])

  const lengths = [0]
  for (let i = 1; i < raw.length; i++) lengths.push(lengths[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]))
  const total = lengths[lengths.length - 1]
  // x, y and the direction across, for each point.
  const line = new Float32Array(POINTS * 4)
  let k = 1
  for (let i = 0; i < POINTS; i++) {
    const at = (i / (POINTS - 1)) * total
    while (k < raw.length - 1 && lengths[k] < at) k++
    const f = (at - lengths[k - 1]) / (lengths[k] - lengths[k - 1] || 1)
    line[i * 4] = raw[k - 1][0] + (raw[k][0] - raw[k - 1][0]) * f
    line[i * 4 + 1] = raw[k - 1][1] + (raw[k][1] - raw[k - 1][1]) * f
  }
  for (let i = 0; i < POINTS; i++) {
    const [a, b] = [Math.max(i - 1, 0), Math.min(i + 1, POINTS - 1)]
    const [dx, dy] = [line[b * 4] - line[a * 4], line[b * 4 + 1] - line[a * 4 + 1]]
    const d = Math.hypot(dx, dy) || 1
    line[i * 4 + 2] = dy / d
    line[i * 4 + 3] = -dx / d
  }
  return line
}

/**
 * The logo as threads: what people say runs up the first arch and into memory,
 * and what is remembered runs over the second one to whoever asks. It measures
 * the elements it is drawn around, so the page decides the layout.
 */
export function Strands({ stage, playing }: { stage: Stage; playing: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const now = useRef({ stage, playing, since: 0, redraw: () => {} })

  useEffect(() => {
    now.current.stage = stage
    now.current.playing = playing
    now.current.since = performance.now()
    now.current.redraw()
  }, [stage, playing])

  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')
    if (!ctx) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let [width, height, leg, gap] = [0, 0, 0, 0]
    let lines: Float32Array[] = []
    let inks: CanvasGradient[] = []
    let boxes: Box[] = []
    let stacked = false
    let frame = 0
    let onScreen = false
    let born = 0

    const measure = () => {
      const home = el.getBoundingClientRect()
      const parts = [...el.parentElement!.querySelectorAll('[data-arch]')].map((part) => part.getBoundingClientRect())
      ;[width, height] = [el.clientWidth, el.clientHeight]
      const dpr = Math.min(devicePixelRatio, 2)
      el.width = Math.round(width * dpr)
      el.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      stacked = parts.length > 1 && parts[1].top > parts[0].top + 20
      gap = stacked ? 1.7 : Math.min(3.4, width / 360)
      leg = gap * (LANES - 1)
      boxes = parts.map((r, i) => ({
        // Side by side, the two share the middle leg, as they do in the logo.
        x0: r.left - home.left - (!stacked && i ? leg / 2 : 0),
        x1: r.right - home.left + (!stacked && !i ? leg / 2 : 0),
        top: r.top - home.top + 6,
        bottom: r.bottom - home.top,
      }))
      lines = boxes.map((box) => centreLine(box, leg))
      inks = boxes.map((box, i) => {
        const ink = ctx.createLinearGradient(box.x0, 0, box.x1, 0)
        for (const [at, colour] of ARCHES[i % 2]) ink.addColorStop(at, colour)
        return ink
      })
      redraw()
    }

    /** One lane of one arch, between two points on the way (0 to 1). */
    const trace = (arch: number, lane: number, from: number, to: number, t: number) => {
      const line = lines[arch]
      const across = (lane - (LANES - 1) / 2) * gap
      const [a, b] = [from * (POINTS - 1), to * (POINTS - 1)]
      // Every point in between, and the exact ends, so that a light glides instead of ticking.
      for (let at = a; ; at = Math.min(Math.floor(at) + 1, b)) {
        const i = Math.min(Math.floor(at), POINTS - 2)
        const f = at - i
        const u = at / (POINTS - 1)
        const mix = (k: number) => line[i * 4 + k] + (line[i * 4 + 4 + k] - line[i * 4 + k]) * f
        // Loose threads: they breathe, and drift over one another.
        const loose = Math.sin(Math.PI * u)
        const off = across * (1 - 0.3 * loose * (0.5 + 0.5 * Math.sin(u * 8 - t * 0.35 + arch * 2)))
          + Math.sin(u * 10 + lane * 0.8 + t * 0.55) * gap * 0.9 * loose
        const [x, y] = [mix(0) + mix(2) * off, mix(1) + mix(3) * off]
        if (at === a) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
        if (at >= b) break
      }
    }
    const stroke = (arch: number, lanes: number[], from: number, to: number, t: number, alpha: number, thick: number, ink?: string) => {
      if (to <= from || alpha <= 0.004) return
      ctx.beginPath()
      for (const lane of lanes) trace(arch, lane, from, to, t)
      ctx.globalAlpha = alpha
      ctx.lineWidth = thick
      ctx.strokeStyle = ink ?? inks[arch]
      ctx.stroke()
    }

    const all = Array.from({ length: LANES }, (_, i) => i)
    const [inner, outer] = [all.slice(0, LANES / 2), all.slice(LANES / 2)]

    const paint = (at: number) => {
      frame = 0
      if (!width || !lines.length) return
      born ||= at
      const t = still ? 4 : (at - born) / 1000
      const { stage, since } = now.current
      const run = still ? 9 : Math.max(0, (at - since) / 1000)
      const dark = document.documentElement.classList.contains('dark')
      ctx.clearRect(0, 0, width, height)
      ctx.lineJoin = 'round'
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'

      // Written once, like the letter: up, over, and on into the second arch.
      const written = still ? [1, 1] : [ease(t / 1.3), ease((t - (stacked ? 0.3 : 0.75)) / 1.3)]
      lines.forEach((_, arch) => stroke(arch, all, 0, written[arch], t, dark ? 0.3 : 0.34, 1))

      /** Threads that stay lit once a light has run along them. The lights do not keep step. */
      const lit = (arch: number, lanes: number[], progress: number, back = false) => {
        if (progress >= done) return stroke(arch, lanes, 0, written[arch], t, dark ? 0.75 : 0.9, dark ? 1.15 : 1.25)
        for (const lane of lanes) {
          const head = progress - ((lane * 0.618) % 1) * 0.24
          if (head <= 0) continue
          const p = Math.min(head, 1)
          stroke(arch, [lane], back ? 1 - p : 0, back ? 1 : p, t, dark ? 0.75 : 0.9, dark ? 1.15 : 1.25)
          for (let k = 0; k < 6; k++) {
            const [near, far] = [head - k * 0.03, head - (k + 1) * 0.03]
            const [f, g] = back ? [1 - near, 1 - far] : [far, near]
            const fade = (1 - k / 6) ** 1.7
            stroke(arch, [lane], Math.max(0, f), Math.min(1, g), t, 0.2 * fade, 7)
            stroke(arch, [lane], Math.max(0, f), Math.min(1, g), t, fade, 1.9, dark ? '#fff' : undefined)
          }
        }
      }

      // Far enough for the last light, and the tail behind it, to have left.
      const done = 1.42
      const go = (delay: number, seconds: number) => inOut((run - delay) / seconds) * done
      lit(0, outer, stage === 0 ? go(0, 1.3) : done)
      if (stage >= 2) lit(0, inner, stage === 2 ? go(0, 1.3) : done)
      if (stage === 4) {
        // The question travels back along two threads, then the answer comes over all of them.
        const question = go(0, 1.1)
        if (question < done) lit(1, [3, 10], question, true)
        lit(1, all, go(1.2, 1.2))
      }
      if (stage === 5) lit(1, all, done)

      // The feet fade into the page.
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'destination-out'
      for (const box of boxes) {
        const fade = ctx.createLinearGradient(0, box.bottom - (stacked ? 70 : 90), 0, box.bottom)
        fade.addColorStop(0, 'transparent')
        fade.addColorStop(1, '#000')
        ctx.fillStyle = fade
        ctx.fillRect(box.x0 - 8, box.bottom - 90, box.x1 - box.x0 + 16, 91)
      }

      const moving = now.current.playing || t < 2.4 || (stage % 2 === 0 && run < 3)
      if (!still && onScreen && moving) redraw()
    }
    const redraw = () => {
      frame ||= requestAnimationFrame(paint)
    }
    now.current.redraw = redraw

    const sizes = new ResizeObserver(measure)
    sizes.observe(el)
    el.parentElement!.querySelectorAll('[data-arch]').forEach((part) => sizes.observe(part))
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) redraw()
    })
    seen.observe(el)
    const theme = new MutationObserver(redraw)
    theme.observe(document.documentElement, { attributeFilter: ['class'] })

    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      seen.disconnect()
      theme.disconnect()
    }
  }, [])

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
}

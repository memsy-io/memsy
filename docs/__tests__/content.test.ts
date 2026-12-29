import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { STORY } from '@/app/components/docs/home/walkthrough'

const pages = readdirSync('content/docs', { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => ({ file, text: readFileSync(join('content/docs', file), 'utf8') }))

describe('content', () => {
  it('only uses card icons that exist', () => {
    // An unknown name renders a card without an icon, and nothing complains.
    const card = readFileSync('app/components/docs/mdx/card.tsx', 'utf8')
    const known = [...card.matchAll(/^ {2}(\w+): [(<]/gm)].map((m) => m[1])
    const used = pages.flatMap(({ text }) => [...text.matchAll(/icon="(\w+)"/g)].map((m) => m[1]))
    expect(used.filter((name) => !known.includes(name))).toEqual([])
  })

  it('shows people on the home page saying what its code sends, in every language', () => {
    const home = pages.find(({ file }) => file === 'index.mdx')!.text
    for (const said of [STORY.mia, STORY.owen, STORY.jules, STORY.memory]) {
      expect(home.replace(/\u2019/g, "'").split(said.replace(/\u2019/g, "'")).length - 1, said).toBe(3)
    }
  })

  it('tells a story that Memsy would share', () => {
    // Memsy only shares a short fact when it has a word like this one in it. Without it, people
    // who copy the sample wait for a shared memory that never comes.
    for (const said of [STORY.mia, STORY.owen, STORY.memory]) expect(said).toContain('approved')
    expect(pages.filter(({ text }) => /need a manager/.test(text)).map(({ file }) => file)).toEqual([])
  })

  it('never sends a team without a role', () => {
    // Memsy shares what a team without a role agrees on with the whole org.
    const alone = pages.flatMap(({ file, text }) =>
      [...text.matchAll(/EventPayload\(([\s\S]*?)\n\s*\)/g)]
        .filter(([event]) => event.includes('team_id') && !event.includes('role_id'))
        .map(() => file),
    )
    expect(alone).toEqual([])
  })

  it('never waits for a memory without a limit', () => {
    const endless = pages.filter(({ text }) => /while.*pending/i.test(text)).map(({ file }) => file)
    expect(endless).toEqual([])
  })

  it('gives every step a title', () => {
    // Without one, a step has no heading and no place in the contents list.
    const untitled = pages.filter(({ text }) => /<Step(?! title="[^"]+")[ >]/.test(text)).map(({ file }) => file)
    expect(untitled).toEqual([])
  })

  it('links to pages and headings that exist', () => {
    // Close enough to how headings get their ids: lower case, punctuation out, spaces to dashes.
    const slug = (heading: string) =>
      heading
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s_-]/gu, '')
        .trim()
        .replace(/\s/g, '-')
    const url = (file: string) => `/docs/${file.replace(/(\/?index)?\.mdx$/, '')}`.replace(/\/$/, '')
    const headings = new Map(
      pages.map(({ file, text }) => [
        url(file),
        [...text.matchAll(/^#{2,4} (.+)$/gm)].map((m) => slug(m[1])),
      ]),
    )
    const broken = pages.flatMap(({ file, text }) =>
      [...text.matchAll(/(?:\]\(|href=")(\/docs[^)"\s]*)/g)]
        .map((m) => m[1])
        .filter((link) => {
          const [page, anchor] = link.split('#')
          return !headings.has(page) || (anchor && !headings.get(page)!.includes(anchor))
        })
        .map((link) => `${file}: ${link}`),
    )
    expect(broken).toEqual([])
  })
})

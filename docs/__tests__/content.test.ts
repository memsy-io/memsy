import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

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

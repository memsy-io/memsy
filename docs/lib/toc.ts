import type { TOCItemType } from 'fumadocs-core/toc'

/** The id of a step, from its title. */
export function stepId(title: string): string {
  return `step-${title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')}`
}

/**
 * Adds a page's numbered steps to its contents list. Fumadocs only knows about
 * headings, which left the pages that need the list most with almost none.
 * Steps inside tabs are left out: they may be hidden when their link is used.
 */
export function withSteps(mdx: string, toc: TOCItemType[]): TOCItemType[] {
  const out: TOCItemType[] = []
  const headings = [...toc]
  let fenced = false
  let parent = 1

  for (const line of mdx.split('\n')) {
    if (/^\s*```/.test(line)) fenced = !fenced
    if (fenced) continue

    if (/^\s*#{2,}\s/.test(line) && headings.length > 0) {
      const heading = headings.shift()!
      parent = Math.min(heading.depth, 2)
      out.push(heading)
    }
    const title = line.match(/^ {2}<Step title="([^"]+)"/)?.[1]
    if (title) out.push({ title, url: `#${stepId(title)}`, depth: parent + 1 })
  }
  return [...out, ...headings]
}

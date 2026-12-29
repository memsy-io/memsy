const link = (name: string, href: string) => (href ? `**[${name}](${href})**` : `**${name}**`)

/** How a component reads in Markdown. Anything not listed keeps only its contents. */
const OPENING: Record<string, (name: string, href: string) => string> = {
  Tab: (name) => `**${name}**`,
  Call: (name) => `**${name}**`,
  Step: (name) => `### ${name}`,
  Accordion: (name) => `### ${name}`,
  CodeFile: (name) => `**${name}**`,
  Card: link,
  StartCard: link,
  Section: (name) => `## ${name}`,
  Fact: (name) => `### ${name}`,
}
const CALLOUTS = ['Note', 'Tip', 'Info', 'Warning', 'Check']

/**
 * An MDX page as plain Markdown, for people who paste it into a chat and for
 * agents that read it. In this repo every component tag has a line of its own
 * and its contents are indented by two spaces, which is all this relies on.
 *
 * With `site`, links to our own pages get it in front, so that they still work
 * after the text has been pasted somewhere else.
 */
export function toMarkdown(mdx: string, site = ''): string {
  const absolute = (text: string) => text.replaceAll('](/', `](${site}/`)
  const out: string[] = []
  let depth = 0
  let quote = ''
  let fence = ''

  for (const raw of mdx.replace(/^---\n[\s\S]*?\n---\n/, '').split('\n')) {
    const line = raw.replace(new RegExp(`^ {0,${depth * 2}}`), '')

    const mark = line.match(/^\s*(`{3,})/)?.[1]
    if (mark && (!fence || mark.length >= fence.length)) fence = fence ? '' : mark
    if (mark || fence) {
      // Which lines belong to whom is for the home page, not for a reader.
      out.push(quote + (mark ? line.replace(/ \w+=\d+-\d+/g, '') : line))
      continue
    }

    const tag = raw.match(/^\s*<(\/?)([A-Z]\w*)([^>]*?)(\/?)>\s*$/)
    if (!tag) {
      out.push(absolute(quote ? (quote + line).trimEnd() : line))
      continue
    }

    const [, closing, component, attributes, empty] = tag
    const attribute = (name: string) => attributes.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? ''
    if (closing) depth--
    else if (!empty) depth++
    if (CALLOUTS.includes(component)) {
      quote = closing ? '' : '> '
      if (!closing) out.push(`> **${attribute('title') || component}**`, '>')
    } else if (!closing && OPENING[component]) {
      out.push('', absolute(OPENING[component](attribute('title') || attribute('name'), attribute('href'))), '')
    }
  }

  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

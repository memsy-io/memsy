import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { toMarkdown } from '@/lib/markdown'

describe('toMarkdown', () => {
  it('leaves out notes that are only for our own highlighter', () => {
    expect(toMarkdown('```python mia=2-6 owen=7-11\nx = 1-2\n```').trim()).toBe('```python\nx = 1-2\n```')
  })

  it('keeps what is inside components, without the indentation', () => {
    const page = `---
title: Page
---

<Steps>
  <Step title="Install it">
    <Tabs>
      <Tab title="Python">
        \`\`\`python
        if ready:
            run("<Tab>")
        \`\`\`
      </Tab>
    </Tabs>

    <Warning>
    Keep the key secret.
    </Warning>
  </Step>
</Steps>

<Card title="Next" href="/docs/next">
  Go on.
</Card>`

    expect(toMarkdown(page)).toBe(`### Install it

**Python**

\`\`\`python
if ready:
    run("<Tab>")
\`\`\`

> **Warning**
>
> Keep the key secret.

**[Next](/docs/next)**

Go on.`)
  })

  it('keeps the titles and links of the home page', () => {
    const page = `<Section title="Start here">
  <StartCards>
    <StartCard title="An app" href="/docs/quickstart" art="app">
      Add memory.
    </StartCard>
  </StartCards>
</Section>

<Facts>
  <Fact title="Good to know">
    It takes a moment.
  </Fact>
</Facts>`

    expect(toMarkdown(page)).toBe(`## Start here

**[An app](/docs/quickstart)**

Add memory.

### Good to know

It takes a moment.`)
  })

  it('writes links out in full, so that they work anywhere, but leaves code alone', () => {
    const page = `See [keys](/docs/signup#keys) and [memsy.io](https://memsy.io).

<Card title="Next" href="/docs/next">
  Go on.
</Card>

\`\`\`md
[keys](/docs/signup)
\`\`\``

    expect(toMarkdown(page, 'https://docs.memsy.io')).toBe(`See [keys](https://docs.memsy.io/docs/signup#keys) and [memsy.io](https://memsy.io).

**[Next](https://docs.memsy.io/docs/next)**

Go on.

\`\`\`md
[keys](/docs/signup)
\`\`\``)
  })

  it('loses no title and no link, on any page', () => {
    // Asking for every one of them is what notices a new component that toMarkdown has not been told about.
    // The title of a CodeWorkspace is the folder name on a drawing of an editor, so that one may go.
    const files = readdirSync('content/docs', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.mdx'))
    for (const file of files) {
      const mdx = readFileSync(join('content/docs', file), 'utf8')
      const markdown = toMarkdown(mdx)
      for (const [, attributes] of mdx.replace(/^ *```[\s\S]*?^ *```/gm, '').matchAll(/^\s*<(?!CodeWorkspace)[A-Z]\w*([^>]*)>\s*$/gm)) {
        const [title, href] = ['title', 'href'].map((name) => attributes.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? '')
        expect(markdown, file).toContain(title)
        expect(markdown, file).toContain(href)
      }
    }
  })

  it('loses no code sample and leaves no component behind, on any page', () => {
    const files = readdirSync('content/docs', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.mdx'))
    for (const file of files) {
      const mdx = readFileSync(join('content/docs', file), 'utf8')
      const markdown = toMarkdown(mdx)
      const fences = (text: string) => text.match(/^[\s>]*```/gm)?.length ?? 0
      expect(fences(markdown), file).toBe(fences(mdx))
      const prose = markdown.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '')
      expect(prose.match(/<\/?[A-Z]\w*/g), file).toBeNull()
    }
  })
})

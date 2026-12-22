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

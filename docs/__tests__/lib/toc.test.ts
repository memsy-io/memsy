import { describe, expect, it } from 'vitest'
import { stepId, withSteps } from '@/lib/toc'

describe('withSteps', () => {
  it('puts steps where they are on the page, below the heading they belong to', () => {
    const mdx = `<Steps>
  <Step title="Get a key">
    \`\`\`bash
## not a heading
    \`\`\`
  </Step>
</Steps>

## Next

<Steps>
  <Step title="Go on">
    #### Inside a step
  </Step>
</Steps>

### Later`
    const toc = [
      { title: 'Next', url: '#next', depth: 2 },
      { title: 'Inside a step', url: '#inside-a-step', depth: 4 },
      { title: 'Later', url: '#later', depth: 3 },
    ]

    expect(withSteps(mdx, toc).map((item) => [item.url, item.depth])).toEqual([
      ['#step-get-a-key', 2],
      ['#next', 2],
      ['#step-go-on', 3],
      ['#inside-a-step', 4],
      ['#later', 3],
    ])
  })

  it('makes ids that are safe in an address', () => {
    expect(stepId('Set `MEMSY_API_KEY`, then restart!')).toBe('step-set-memsy-api-key-then-restart')
  })
})

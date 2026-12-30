import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/docs-source', () => ({
  source: {
    getPage: () => ({ url: '/docs/quickstart', data: { title: 'Quickstart', description: 'Start here.' } }),
    generateParams: () => [],
  },
  pageMarkdown: () => 'Text.',
}))

import { GET } from '@/app/docs-md/[[...slug]]/route'

describe('a page as Markdown', () => {
  it('stays out of search engines and points to the real page', async () => {
    const response = await GET(new Request('https://docs.memsy.io/docs/quickstart.md'), {
      params: Promise.resolve({ slug: ['quickstart'] }),
    })

    expect(response.headers.get('X-Robots-Tag')).toBe('noindex')
    expect(response.headers.get('Link')).toMatch(/^<https:\/\/[^/]+\/docs\/quickstart>; rel="canonical"$/)
    expect(await response.text()).toBe('# Quickstart\n\n> Start here.\n\nText.\n')
  })
})

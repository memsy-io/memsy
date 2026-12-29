import { notFound } from 'next/navigation'
import { pageMarkdown, source } from '@/lib/docs-source'
import { getSiteUrl } from '@/lib/theme-config'

export const dynamic = 'force-static'
export const dynamicParams = false

/** Any docs page with `.md` after its address, as plain Markdown. See the rewrites in next.config.mjs. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const page = source.getPage((await params).slug)
  if (!page) notFound()

  const { title, description } = page.data
  return new Response([`# ${title}`, description && `> ${description}`, pageMarkdown(page)].filter(Boolean).join('\n\n') + '\n', {
    headers: {
      // Not text/markdown, which some browsers download instead of showing.
      'Content-Type': 'text/plain; charset=utf-8',
      // A copy for people and agents. Search engines should send readers to the page itself.
      'X-Robots-Tag': 'noindex',
      Link: `<${getSiteUrl()}${page.url}>; rel="canonical"`,
    },
  })
}

export function generateStaticParams() {
  return source.generateParams()
}

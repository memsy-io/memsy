import { notFound } from 'next/navigation'
import { pageMarkdown, source } from '@/lib/docs-source'

export const dynamic = 'force-static'
export const dynamicParams = false

/** Any docs page with `.md` after its address, as plain Markdown. See the rewrites in next.config.mjs. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const page = source.getPage((await params).slug)
  if (!page) notFound()

  const { title, description } = page.data
  return new Response([`# ${title}`, description && `> ${description}`, pageMarkdown(page)].filter(Boolean).join('\n\n') + '\n', {
    // Not text/markdown, which some browsers download instead of showing.
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}

export function generateStaticParams() {
  return source.generateParams()
}

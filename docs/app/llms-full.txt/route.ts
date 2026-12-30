import { pageMarkdown, source } from '@/lib/docs-source'
import { siteConfig, getSiteUrl } from '@/lib/theme-config'

export const dynamic = 'force-static'

export async function GET() {
  const baseUrl = getSiteUrl()
  const pages = source.getPages()

  // Build llms-full.txt following llmstxt.org format
  let content = `# ${siteConfig.name}

> ${siteConfig.description}

This document contains the full content of all documentation pages for AI consumption.

---

`

  // Add full content of each documentation page
  for (const page of pages) {
    const title = page.data.title
    const description = page.data.description || ''
    const url = `${baseUrl}${page.url}`

    content += `## ${title}\n\n`
    content += `**URL:** ${url}\n`
    if (description) {
      content += `**Description:** ${description}\n`
    }
    content += `\n`

    content += pageMarkdown(page)
    content += `\n\n---\n\n`
  }

  // Add links section if configured
  const hasLinks = siteConfig.links.github || siteConfig.links.discord || siteConfig.links.support
  if (hasLinks) {
    content += `## Links

`
    if (siteConfig.links.github) {
      content += `- [GitHub](${siteConfig.links.github})\n`
    }
    if (siteConfig.links.discord) {
      content += `- [Discord](${siteConfig.links.discord})\n`
    }
    if (siteConfig.links.support) {
      content += `- [Support](${siteConfig.links.support})\n`
    }
  }

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  })
}

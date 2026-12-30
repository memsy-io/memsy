import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { docs } from '../.source/server'
import { loader, type InferPageType } from 'fumadocs-core/source'
import { toMarkdown } from './markdown'
import { getSiteUrl } from './theme-config'

export const source = loader({
  baseUrl: '/docs',
  source: docs.toFumadocsSource(),
})

export type DocsPage = InferPageType<typeof source>

/** The page as it was written. Read while building, never on a request. */
export function pageSource(page: DocsPage): string {
  return readFileSync(join(process.cwd(), 'content/docs', page.path), 'utf8')
}

/** The page's own text, as Markdown that can leave the site. */
export function pageMarkdown(page: DocsPage): string {
  return toMarkdown(pageSource(page), getSiteUrl())
}

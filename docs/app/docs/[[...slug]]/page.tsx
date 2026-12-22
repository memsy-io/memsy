import { pageSource, source } from '@/lib/docs-source'
import { withSteps } from '@/lib/toc'
import { notFound } from 'next/navigation'
import { DocsTOC, InlineTOC } from '../../components/docs/docs-toc'
import { DocsPager } from '../../components/docs/docs-pager'
import { Enter } from '../../components/docs/enter'
import { Contents } from '../../components/docs/home/contents'
import { Section } from '../../components/docs/home/section'
import { PageActions } from '../../components/docs/page-actions'
import { getMDXComponents } from '../../components/docs/mdx'
import { findNeighbour } from 'fumadocs-core/page-tree'
import type { Metadata } from 'next'
import type { Root, Node } from 'fumadocs-core/page-tree'
import { getSiteUrl } from '@/lib/theme-config'

interface PageProps {
  params: Promise<{ slug?: string[] }>
}

// Find the section separator that precedes this page in the tree
function findSectionName(tree: Root, pageUrl: string): string {
  let lastSeparator = 'Documentation'

  function traverse(nodes: Node[]): string | null {
    for (const node of nodes) {
      if (node.type === 'separator') {
        // node.name can be ReactNode, convert to string safely
        lastSeparator = typeof node.name === 'string' ? node.name : 'Documentation'
      } else if (node.type === 'page' && node.url === pageUrl) {
        return lastSeparator
      } else if (node.type === 'folder' && node.children) {
        const result = traverse(node.children)
        if (result) return result
      }
    }
    return null
  }

  return traverse(tree.children) || lastSeparator
}

export default async function DocsPage({ params }: PageProps) {
  const { slug } = await params
  const page = source.getPage(slug)

  if (!page) notFound()

  const MDXContent = page.data.body
  const tree = source.pageTree

  if (page.url === '/docs') {
    return (
      <Enter className="pb-16">
        <MDXContent components={getMDXComponents()} />
        <Section title="Everything in the docs">
          <Contents tree={tree} />
        </Section>
      </Enter>
    )
  }

  const toc = withSteps(pageSource(page), page.data.toc)
  const neighbours = findNeighbour(tree, page.url)
  const link = (node?: { url: string }) => {
    const target = source.getPages().find((other) => other.url === node?.url)
    return target && { name: target.data.title, url: target.url, description: target.data.description }
  }

  return (
    // The key makes a new page a new element, which is what plays the entrance.
    <Enter key={page.url} className="flex gap-12 pt-10 pb-20 xl:gap-16">
      <article className="mx-auto min-w-0 max-w-[46rem] flex-1">
        <header className="mb-10">
          <p className="mb-2 text-sm text-muted-foreground">{findSectionName(tree, page.url)}</p>
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
            <h1 className="min-w-0 text-[2.125rem] leading-[1.1] font-medium tracking-[-0.035em] text-balance sm:text-[2.5rem]">
              {page.data.title}
            </h1>
            <PageActions url={page.url} />
          </div>
          {page.data.description && (
            <p className="mt-4 text-lg leading-relaxed text-pretty text-muted-foreground">{page.data.description}</p>
          )}
        </header>

        <InlineTOC toc={toc} />

        <div className="prose prose-slate dark:prose-invert max-w-none">
          <MDXContent components={getMDXComponents()} />
        </div>

        <DocsPager previous={link(neighbours.previous)} next={link(neighbours.next)} />
      </article>

      <DocsTOC toc={toc} />
    </Enter>
  )
}

export async function generateStaticParams() {
  return source.generateParams()
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const page = source.getPage(slug)

  if (!page) return {}

  const tree = source.pageTree
  const section = findSectionName(tree, page.url)
  const title = page.data.title
  const description = page.data.description

  // Build OG image URL with query params
  // getSiteUrl() auto-detects Vercel deployments
  const baseUrl = getSiteUrl()
  const ogImageUrl = new URL(`${baseUrl}/api/og`)
  ogImageUrl.searchParams.set('title', title)
  ogImageUrl.searchParams.set('section', section)

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      url: `${baseUrl}${page.url}`,
      images: [
        {
          url: ogImageUrl.toString(),
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl.toString()],
    },
  }
}

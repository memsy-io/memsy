import Link from 'next/link'
import type { Node, Root } from 'fumadocs-core/page-tree'

type Group = { name: string; links: Array<{ name: string; url: string }> }

const text = (name: React.ReactNode) => (typeof name === 'string' ? name : '')

/** The page tree as groups of links: one for each section, and one for each folder inside it. */
export function groupsOf(tree: Root): Group[] {
  const groups: Group[] = []
  const visit = (nodes: Node[], prefix = '') => {
    for (const node of nodes) {
      if (node.type === 'separator') groups.push({ name: text(node.name), links: [] })
      else if (node.type === 'page') groups.at(-1)?.links.push({ name: text(node.name), url: node.url })
      else {
        const pages = node.children.some((child) => child.type === 'page')
        if (pages) groups.push({ name: prefix ? `${text(node.name)} ${prefix}` : text(node.name), links: [] })
        visit(node.children, text(node.name))
      }
    }
  }
  visit(tree.children)
  return groups.filter((group) => group.links.length > 0)
}

/** Everything in the docs on one screen, always in step with the menu. */
export function Contents({ tree }: { tree: Root }) {
  return (
    <div className="mt-8 gap-x-10 sm:columns-2 lg:columns-4">
      {groupsOf(tree).map((group) => (
        <section key={group.name} className="mb-10 break-inside-avoid">
          <h3 className="font-medium">{group.name}</h3>
          <ul className="mt-3 border-l border-border">
            {group.links.map((link) => (
              <li key={link.url}>
                <Link
                  href={link.url}
                  className="-ml-px block border-l border-transparent py-1.5 pl-4 text-[0.9375rem] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

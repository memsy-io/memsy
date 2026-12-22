import Link from 'next/link'

export default function DocsNotFound() {
  return (
    <div className="max-w-xl py-16">
      <h1 className="text-[2.5rem] leading-[1.1] font-medium tracking-[-0.035em]">This page doesn&apos;t exist</h1>
      <p className="mt-4 leading-7 text-body">
        It may have moved. Search the docs with <kbd className="font-mono text-sm">⌘K</kbd>, pick a page from the menu,
        or start here:
      </p>
      <ul className="mt-6 space-y-3">
        {[
          { href: '/docs', label: 'Memsy Docs' },
          { href: '/docs/quickstart', label: 'Quickstart' },
          { href: '/docs/reference/python/memsy-client', label: 'API Reference' },
        ].map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-[var(--accent)] underline underline-offset-4">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

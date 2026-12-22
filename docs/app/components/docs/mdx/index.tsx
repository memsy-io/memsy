import type { MDXComponents } from 'mdx/types'
import Link from 'next/link'
import Image from 'next/image'

// Component imports
import { Card, CardGroup } from './card'
import { Info, Tip, Warning, Note, Check } from './callout'
import { Steps, Step } from './steps'
import { Tabs, Tab } from './tabs'
import { CodeWorkspace, CodeFile } from './code-workspace'
import { Accordion, AccordionGroup } from './accordion'
import { CodeBlock } from './code-block'
import { Frame } from './frame'
import { YouTube } from './youtube'
import { Pre } from './pre'
import { EventFlow, SharingTree } from './figures'
import { Hero } from '../home/hero'
import { Facts, Fact, Section } from '../home/section'
import { StartCard, StartCards } from '../home/start-card'
import { Call, Walkthrough } from '../home/walkthrough'

// Re-export for direct imports
export { Card, CardGroup } from './card'
export { Info, Tip, Warning, Note, Check } from './callout'
export { Steps, Step } from './steps'
export { Tabs, Tab } from './tabs'
export { CodeWorkspace, CodeFile } from './code-workspace'
export { Accordion, AccordionGroup } from './accordion'
export { CodeBlock } from './code-block'
export { Frame } from './frame'
export { YouTube } from './youtube'
export { Pre } from './pre'

function HeadingLink({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <a href={`#${id}`} className="text-inherit no-underline">
      {children}
      <span
        aria-hidden="true"
        className="ml-2 text-muted-foreground opacity-0 transition-opacity group-hover/heading:opacity-100"
      >
        #
      </span>
    </a>
  )
}

export function getMDXComponents(): MDXComponents {
  return {
    // Custom components
    Card,
    CardGroup,
    Info,
    Tip,
    Warning,
    Note,
    Check,
    Steps,
    Step,
    Tabs,
    Tab,
    CodeWorkspace,
    CodeFile,
    Accordion,
    AccordionGroup,
    CodeBlock,
    Frame,
    YouTube,

    // Figures
    EventFlow,
    SharingTree,

    // Home page only
    Hero,
    Walkthrough,
    Call,
    Section,
    StartCards,
    StartCard,
    Facts,
    Fact,

    // HTML element overrides
    h1: ({ children, id }) => (
      <h1 id={id} className="scroll-m-20 text-4xl font-bold tracking-tight mt-8 mb-4 first:mt-0">
        {children}
      </h1>
    ),
    h2: ({ children, id }) => (
      <h2 id={id} className="group/heading scroll-m-24 mt-14 mb-4 text-[1.625rem] leading-tight font-medium tracking-[-0.025em]">
        <HeadingLink id={id}>{children}</HeadingLink>
      </h2>
    ),
    h3: ({ children, id }) => (
      <h3 id={id} className="group/heading scroll-m-24 mt-10 mb-3 text-lg leading-snug font-medium tracking-[-0.015em]">
        <HeadingLink id={id}>{children}</HeadingLink>
      </h3>
    ),
    h4: ({ children, id }) => (
      <h4 id={id} className="scroll-m-24 mt-8 mb-3 font-medium">
        {children}
      </h4>
    ),
    p: ({ children }) => (
      <p className="leading-7 text-body [&:not(:first-child)]:mt-4">
        {children}
      </p>
    ),
    a: ({ href, children }) => {
      const isExternal = href?.startsWith('http')
      if (isExternal) {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] underline decoration-[var(--accent)]/35 underline-offset-4 hover:decoration-[var(--accent)]"
          >
            {children}
          </a>
        )
      }
      return (
        <Link href={href || ''} className="text-[var(--accent)] underline decoration-[var(--accent)]/35 underline-offset-4 hover:decoration-[var(--accent)]">
          {children}
        </Link>
      )
    },
    ul: ({ children }) => (
      <ul className="my-4 ml-6 list-disc text-body [&>li]:mt-2">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="my-4 ml-6 list-decimal text-body [&>li]:mt-2">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="leading-7">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote className="mt-6 border-l-4 border-border pl-4 italic text-muted-foreground">
        {children}
      </blockquote>
    ),
    hr: () => <hr className="my-8 border-border" />,
    table: ({ children }) => (
      <div className="my-6 w-full overflow-x-auto rounded-xl border border-border">
        <table className="m-0 w-full border-collapse text-sm">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-card">{children}</thead>
    ),
    tbody: ({ children }) => (
      <tbody className="divide-y divide-border">{children}</tbody>
    ),
    tr: ({ children }) => <tr>{children}</tr>,
    th: ({ children }) => (
      <th className="border-b border-border px-4 py-2.5 text-left font-medium text-muted-foreground">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="px-4 py-3 align-top text-body">{children}</td>
    ),
    pre: Pre,
    code: ({ children, className }) => {
      // Inline code (no className from syntax highlighter)
      if (!className) {
        return (
          <code className="px-1.5 py-0.5 mx-0.5 rounded-md bg-muted border border-border/50 text-[0.875em] font-mono text-foreground break-words [table_&]:mx-0 [table_&]:px-1 [table_&]:text-xs">
            {children}
          </code>
        )
      }
      // Code block (has className from syntax highlighter)
      return <code className={className}>{children}</code>
    },
    img: ({ src, alt, ...props }) => (
      <span className="block my-6">
        <Image
          src={src || ''}
          alt={alt || ''}
          width={800}
          height={400}
          className="rounded-lg max-w-full h-auto"
          {...props}
        />
      </span>
    ),
    strong: ({ children }) => (
      <strong className="font-semibold text-foreground">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
  }
}

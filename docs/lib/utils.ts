import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Markdown as a reader would see it, for search results, which come back as source text. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\|?(\s*:?-{3,}:?\s*\|)+/g, ' ') // the line under a table's header
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\\?\|/g, ' ')
    .replace(/\*\*|`/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

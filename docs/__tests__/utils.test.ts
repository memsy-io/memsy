import { describe, it, expect } from 'vitest'
import { cn, plainText } from '../lib/utils'

describe('cn utility', () => {
  it('should merge class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('should handle conditional classes', () => {
    expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz')
  })

  it('should merge Tailwind classes correctly', () => {
    expect(cn('px-4', 'px-6')).toBe('px-6')
    expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500')
  })

  it('should handle arrays', () => {
    expect(cn(['foo', 'bar'])).toBe('foo bar')
  })

  it('should handle undefined and null', () => {
    expect(cn('foo', undefined, null, 'bar')).toBe('foo bar')
  })
})

describe('plainText', () => {
  it('removes emphasis, code marks and link targets', () => {
    expect(plainText('**One** `session_id`, see [Search](/docs/search#x)')).toBe('One session_id, see Search')
  })

  it('turns a table into its words', () => {
    expect(plainText('| You send | You get |\n| --- | --- |\n| `actor_id` | Their memories |')).toBe(
      'You send You get actor_id Their memories',
    )
  })
})

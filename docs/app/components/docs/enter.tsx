'use client'

import { useEffect, useState } from 'react'

let visited = false

/** Eases a page in when it is reached by a link. The first page is simply there. */
export function Enter({ className = '', children }: { className?: string; children: React.ReactNode }) {
  const [arriving] = useState(() => visited)
  useEffect(() => {
    visited = true
  }, [])
  return <div className={`${className} ${arriving ? 'enter' : ''}`}>{children}</div>
}

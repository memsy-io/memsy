import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { themeConfig, siteConfig } from '@/lib/theme-config'

// Default Node.js runtime (Fluid Compute on Vercel) — explicit edge
// runtime was hanging Turbopack production builds during page-data
// collection, and is no longer recommended.

const logo = `data:image/png;base64,${readFileSync(join(process.cwd(), 'public', siteConfig.logo.src)).toString('base64')}`

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  let title = searchParams.get('title') || 'Documentation'
  const section = searchParams.get('section') || siteConfig.name

  // Truncate very long titles to prevent overflow
  if (title.length > 60) {
    title = title.slice(0, 57) + '...'
  }

  // Determine font size based on title length
  const fontSize = title.length > 40 ? 48 : title.length > 25 ? 56 : 64

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          background: themeConfig.ogImage.background,
          padding: '64px',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- this renders to a picture, not a page */}
        <img src={logo} width={158} height={112} alt="" />

        {/* Section name */}
        <div
          style={{
            display: 'flex',
            marginTop: 'auto',
          }}
        >
          <span
            style={{
              color: themeConfig.ogImage.sectionColor,
              fontSize: '28px',
              fontWeight: 500,
            }}
          >
            {section}
          </span>
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: `${fontSize}px`,
            fontWeight: 700,
            color: themeConfig.ogImage.titleColor,
            marginTop: '16px',
            lineHeight: 1.1,
            maxWidth: '100%',
            overflow: 'hidden',
          }}
        >
          {title}
        </div>

        {/* A hairline in the colours of the logo */}
        <div style={{ marginTop: '44px', width: '100%', height: '4px', background: themeConfig.ogImage.gradient }} />
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  )
}

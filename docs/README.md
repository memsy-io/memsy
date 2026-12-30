# Memsy Python SDK — docs site

Public documentation for the [`memsy`](https://pypi.org/project/memsy/) Python SDK. Built with [Unmint](https://github.com/gregce/unmint) (Next.js 16 + Fumadocs + Tailwind).

## Local development

```bash
npm install
npm run dev          # dev server at http://localhost:3000
npm run build        # production build (.next/)
npm run start        # serve the production build
npm run lint         # eslint
npm run test         # vitest
```

## Where things live

```
docs/
├── app/                       # Next.js app router routes
│   ├── docs/[[...slug]]       # dynamic docs route
│   ├── docs-md/[[...slug]]    # the same pages as Markdown, at /docs/<page>.md
│   ├── api/og                 # OG image generator
│   └── api/search             # search endpoint
├── content/
│   └── docs/                  # MDX pages — write content here
│       ├── meta.json          # sidebar order + section separators
│       └── *.mdx
├── lib/
│   ├── theme-config.ts        # logo, links, share image
│   ├── code-theme.ts          # colors of code samples
│   └── markdown.ts            # MDX to Markdown, for "Copy page" and llms-full.txt
└── public/                    # static assets (logo, favicon)
```

## Adding a page

1. Create a new `.mdx` file under `content/docs/`.
2. Add it to `content/docs/meta.json` in the desired sidebar position.
3. Frontmatter takes `title` and `description`.

Available MDX components: `<CardGroup>` / `<Card>`, `<Steps>` / `<Step>`, `<Tabs>` / `<Tab>`, `<AccordionGroup>` / `<Accordion>`, `<Info>` / `<Tip>` / `<Warning>` / `<Note>` / `<Check>`. See any existing page (e.g. `content/docs/quickstart.mdx`) for usage.

Put every component tag on a line of its own, indent what is inside by two spaces, and give each `<Step>` a title. The Markdown version and the "On this page" list depend on it, and the tests check it.

The home page (`content/docs/index.mdx`) has components of its own, in `app/components/docs/home/`. Its example plays along with the code: `mia=2-6` after a code fence names the lines that light up. When you change the sentences in the code, change `STORY` in `walkthrough.tsx` too.

## Branding

Logo, footer and links live in `lib/theme-config.ts`. Colors for both themes are the variables at the top of `app/globals.css`.

## Deployment (Vercel)

Configure once in the Vercel project UI:

- **Root Directory**: `docs/`
- **Framework Preset**: Next.js (auto-detected)
- Production domain: e.g. `docs.memsy.io`

No `vercel.json` required. Pushing to `main` deploys; PRs get preview URLs automatically.

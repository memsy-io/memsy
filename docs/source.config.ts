import { defineConfig, defineDocs } from 'fumadocs-mdx/config'
import { rehypeCode, rehypeCodeDefaultOptions, type RehypeCodeOptions } from 'fumadocs-core/mdx-plugins'
import { codeThemes } from './lib/code-theme'

export const docs = defineDocs({
  dir: 'content/docs',
})

export default defineConfig({
  mdxOptions: {
    rehypePlugins: [
      [
        rehypeCode,
        {
          themes: codeThemes,
          transformers: [
            ...(rehypeCodeDefaultOptions.transformers ?? []),
            {
              name: 'memsy:parts',
              // ```python mia=2-6 owen=7-11  names lines, so that a component can point at them.
              line(node, line) {
                for (const [, part, from, to] of (this.options.meta?.__raw ?? '').matchAll(/(\w+)=(\d+)-(\d+)/g)) {
                  if (line >= Number(from) && line <= Number(to)) node.properties['data-part'] = part
                }
              },
            },
          ],
        } satisfies RehypeCodeOptions,
      ],
    ],
  },
})

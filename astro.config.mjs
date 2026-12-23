import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkTypst from './src/plugins/remark-typst.mjs';

// https://astro.build/config
export default defineConfig({
  output: 'static',
  site: 'https://defending1.github.io',
  base: '/',
  integrations: [mdx()],
  markdown: {
    remarkPlugins: [remarkMath, remarkTypst],
    rehypePlugins: [rehypeKatex],
    shikiConfig: {
      theme: 'github-dark-dimmed',
      wrap: true,
    },
  },
});

# Design Plan: Minimalist Personal Website & Blog

A lightweight, typography-driven personal website and blog built with [Astro](https://astro.build), featuring build-time static rendering for both **LaTeX** and **Typst**, zero runtime JavaScript requirement for core content, and an accessible dual light/dark theme system.

---

## 1. Goal Description

The objective is to create a minimalistic, high-performance personal website and blog based on the specifications in `todo.md`:
- **Aesthetic**: Simple, distraction-free typography, uncluttered layout, no heavy CSS frameworks.
- **Front Page**: Name, avatar/photo, concise biographical summary, featured projects, and recent blog posts.
- **Blog System**: Markdown/MDX content collections with tags, dates, and clean reading experience.
- **Math & Technical Rendering**:
  - Full **LaTeX** support rendered at build time via KaTeX (zero client-side JS).
  - Full **Typst** support compiled to vector SVGs at build time using the system's Typst engine (zero client-side JS).
- **Progressive Enhancement**: 100% readable and functional with JavaScript disabled, optimized for low-end devices and slow connections.
- **Theming**: Light and dark themes that default to the user's system preference (`prefers-color-scheme`), with an optional manual toggle when JavaScript is available.
- **Hosting**: Static Site Generation (`output: 'static'`) for hosting on GitHub Pages or any static git repository host.

---

## 2. User Decisions & Configuration

- **Author**: Alberto Defendi
- **Social Links**:
  - GitHub (`https://github.com/alberto` placeholder)
  - Email (`mailto:alberto@example.com` placeholder)
- **Typst Architecture**:
  - **Standalone `.typ` documents**: Stored in `src/content/typst/`. During SSG build time, each `.typ` document is compiled into:
    1. Static vector SVG page(s) embedded in the clean, responsive web layout (zero client-side JS needed).
    2. A standalone downloadable PDF output automatically linked in the reader header.
    3. Metadata header parsing (`// title: ...`, `// date: ...`, `// description: ...`) so Typst posts appear alongside Markdown posts in the blog archive and front page.
  - **Embedded ````typst ```` blocks**: Available inside any Markdown/MDX blog post via the custom `remark-typst` build-time plugin.
- **LaTeX Support**: Native `remark-math` + `rehype-katex` build-time pre-rendering.
- **Font Strategy**: Fast, zero-network-transfer modern system font stack optimized for low-end devices and zero JS.

---

## 4. Proposed Architecture & System Design

```mermaid
graph TD
    subgraph Build Time [SSG Build Time (Astro + Unified)]
        MD[Markdown / MDX Content]
        LaTeX[LaTeX Equations: $...$ & $$...$$]
        TypstCode[Typst Blocks: ```typst ... ```]
        
        MD --> LaTeX
        MD --> TypstCode
        
        LaTeX -->|remark-math + rehype-katex| PreHTML[Static KaTeX HTML + CSS]
        TypstCode -->|remark-typst + /bin/typst| PreSVG[Static SVG Elements]
        
        PreHTML --> AstroCompiler[Astro Static Compiler]
        PreSVG --> AstroCompiler
    end

    subgraph Client [Browser / Client Output]
        AstroCompiler --> PureHTML[Pure Static HTML & CSS]
        PureHTML -->|No JS Needed| LowEnd[Low-end Device / No-JS Browsers]
        PureHTML -->|Progressive Enhancement| Modern[Theme Switcher & LocalStorage]
    end
```

### 4.1 Theme Architecture (No-JS Compatible)

The theme system works without JavaScript while supporting user overrides:

```mermaid
flowchart TD
    Start[Page Request] --> CSSCheck{Is JS Enabled?}
    CSSCheck -->|No| CSSMedia[CSS prefers-color-scheme handles Dark / Light automatically]
    CSSCheck -->|Yes| InlineScript[Inline Head Script checks localStorage]
    InlineScript -->|Found 'dark' or 'light'| SetAttr[Apply data-theme='dark' | 'light' on html]
    InlineScript -->|None found| FallbackSys[Rely on prefers-color-scheme]
    SetAttr --> Render[Zero FOUC Page Render]
    FallbackSys --> Render
```

1. **CSS Variables**: `src/styles/global.css` defines base color tokens for `:root` (light) and `@media (prefers-color-scheme: dark)` (dark).
2. **Explicit Overrides**: Selectors `[data-theme="light"]` and `[data-theme="dark"]` override variables when the user manually toggles the theme.
3. **No-JS Fallback**: If JavaScript is disabled, the page naturally follows the OS dark/light mode with zero flashes or broken states.
4. **FOUC Prevention**: A minimal inline `<script>` in `<head>` (less than 10 lines) reads `localStorage.getItem('theme')` and sets `document.documentElement.dataset.theme` before layout rendering.

---

## 5. Proposed Changes & File Structure

```
new-website/
├── .github/
│   └── workflows/
│       └── deploy.yml          # [NEW] Automated GitHub Pages deployment
├── public/
│   ├── favicon.svg             # [NEW] Minimalist vector favicon
│   └── avatar.jpg              # [NEW] Placeholder profile avatar
├── src/
│   ├── components/
│   │   ├── BaseHead.astro      # [NEW] Meta tags, SEO, inline theme script, KaTeX CSS link
│   │   ├── Header.astro        # [NEW] Site title, navigation links, theme switcher
│   │   ├── Footer.astro        # [NEW] Minimal copyright, RSS feed link, social links
│   │   ├── ThemeToggle.astro   # [NEW] Accessible switcher (button + noscript indicator)
│   │   ├── PostPreview.astro   # [NEW] Date + title + excerpt list element
│   │   └── ProjectCard.astro   # [NEW] Clean, compact project showcase item
│   ├── content/
│   │   ├── blog/
│   │   │   ├── welcome.md      # [NEW] Welcome post introducing the site
│   │   │   ├── math-latex.md   # [NEW] Demo post showcasing LaTeX equations
│   │   │   └── math-typst.md   # [NEW] Demo post showcasing Typst rendering
│   │   └── projects/
│   │       └── sample.json     # [NEW] Featured project items data
│   ├── layouts/
│   │   ├── BaseLayout.astro    # [NEW] Standard skeleton (header, main container, footer)
│   │   └── BlogPost.astro      # [NEW] Article layout with metadata, reading time, content
│   ├── pages/
│   │   ├── index.astro         # [NEW] Front page (Bio, Featured Projects, Recent Posts)
│   │   ├── blog/
│   │   │   ├── index.astro     # [NEW] Complete blog archive
│   │   │   └── [...slug].astro # [NEW] Dynamic post routing
│   │   ├── projects.astro      # [NEW] Dedicated projects archive page
│   │   ├── 404.astro           # [NEW] Lightweight 404 page
│   │   └── rss.xml.ts          # [NEW] RSS feed generator
│   ├── plugins/
│   │   └── remark-typst.mjs    # [NEW] Custom build-time Typst compiler plugin
│   ├── styles/
│   │   └── global.css          # [NEW] Minimalist stylesheet, theme tokens, typography
│   └── content.config.ts       # [NEW] Type-safe Astro content collection schema
├── astro.config.mjs            # [NEW] Astro configuration with remark/rehype pipelines
├── package.json                # [NEW] Dependencies (astro, katex, remark-math, rehype-katex)
├── tsconfig.json               # [NEW] Standard TypeScript configuration
└── todo.md                     # Existing specification
```

---

### Component Specifications

#### 1. Typst Remark Plugin (`src/plugins/remark-typst.mjs`)
Transforms ````typst ```` code blocks into inline SVG during Markdown parsing:
```javascript
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import { visit } from 'unist-util-visit';

const cache = new Map();

export default function remarkTypst() {
  return (tree) => {
    visit(tree, 'code', (node) => {
      if (node.lang !== 'typst' && node.lang !== 'typ') return;

      const code = node.value.trim();
      const hash = crypto.createHash('sha256').update(code).digest('hex');

      let svg = cache.get(hash);
      if (!svg) {
        const preamble = '#set page(width: auto, height: auto, margin: 0.5em)\n';
        svg = execFileSync('typst', ['compile', '--format', 'svg', '-', '-'], {
          input: preamble + code,
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
        });
        cache.set(hash, svg);
      }

      node.type = 'html';
      node.value = `<div class="typst-container" role="img" aria-label="Typst Diagram">${svg}</div>`;
    });
  };
}
```

#### 2. Astro Configuration (`astro.config.mjs`)
Integrates KaTeX for LaTeX and `remark-typst` for Typst:
```javascript
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkTypst from './src/plugins/remark-typst.mjs';

export default defineConfig({
  site: 'https://alberto.github.io', // Configurable
  output: 'static',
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
```

#### 3. Minimalist Typography & Styling (`src/styles/global.css`)
- Strict byte budget: < 8KB total CSS.
- Responsive container with optimal reading width (`max-width: 68ch`).
- Semantic HTML styling with high contrast ratios meeting WCAG AAA standards.
- Dark and light theme CSS variable design:
  - Backgrounds: `#ffffff` (light), `#121212` (dark)
  - Text: `#1a1a1a` (light), `#e0e0e0` (dark)
  - Accents: Subtle links with underlines, clean border tones (`#e5e7eb` / `#27272a`).

#### 4. Accessible Theme Toggle (`src/components/ThemeToggle.astro`)
- Clean icon/text toggle button.
- Graceful `<noscript>` fallback displaying a subtle note or indicator.
- Keyboard accessible (`Tab`, `Enter`, `Space`) with `aria-label` and `aria-live`.

---

## 6. Verification Plan

### Automated Verification
1. **Dependency Installation**:
   ```bash
   bun install
   ```
2. **Build Validation**:
   ```bash
   bun run build
   ```
   Verify that:
   - Output directory `dist/` is generated with 100% static HTML, CSS, and SVG.
   - LaTeX equations are rendered to `<span class="katex">` structures without runtime script tags.
   - Typst code blocks are rendered directly to inline `<svg>` elements.
3. **Typing & Lint Checks**:
   ```bash
   bun x astro check
   ```

### Manual Verification
1. **Zero-JS Test**:
   - Open browser Developer Tools, disable JavaScript in browser settings.
   - Reload page and test:
     - Navigation between Home, Blog, Projects, and Post pages.
     - LaTeX equations rendering properly with formatting and symbols.
     - Typst SVGs rendering sharply and responsively.
     - Light/Dark theme switching automatically following OS mode (`prefers-color-scheme`).
2. **Theme Switcher Test (with JS enabled)**:
   - Toggle theme button between System, Light, and Dark.
   - Reload the page to confirm `localStorage` persists the choice without page flicker.
3. **Low-End Device Emulation**:
   - Throttle CPU (4x/6x slowdown) and Network (Slow 3G) in browser DevTools.
   - Confirm Lighthouse performance score is 98-100 with zero layout shifts (CLS = 0) and rapid First Contentful Paint (< 0.5s).

# Walkthrough: Minimalist Personal Website & Blog

We have built a high-performance, minimalist personal website and blog for **Alberto Defendi** using [Astro](https://astro.build), designed to be lightweight, distraction-free, and fully functional without client-side JavaScript.

---

## 1. Accomplishments & Architecture

### 1.1 Aesthetic, Warm Theming & Responsive Layout
- **Wider Desktop Ergonomics**: Container width expanded to `max-width: 860px` with generous desktop padding (`2.75rem 2rem`), removing the overly narrow constraint while maintaining comfortable reading line lengths.
- **Enlarged Profile Avatar**: Photo size increased significantly to `165px` on desktop and `130px` on mobile, rendered with a warmer amber-terracotta gradient, subtle shadow, and clean border.
- **Warm Theme Palette**:
  - **Light Mode**: Warm cream/parchment background (`#fbf9f5` / `#f2ece4`), deep espresso text (`#2c2520`), warm taupe secondary elements (`#6e6459`), and amber-terracotta accent links (`#b45309`).
  - **Dark Mode**: Warm dark walnut/espresso stone (`#1c1917` / `#292524`), warm ivory text (`#f5f0ea`), and amber glow accents (`#f59e0b`).
  - **Typst Warm Inversion**: Typst vector graphics in dark mode are tinted with a warm sepia tone (`filter: invert(0.92) hue-rotate(180deg) sepia(0.2)`), eliminating harsh blue-white glare.
- **Enlarged, Pristine Formula Rendering**:
  - **Fixed Broken Glyphs (Local KaTeX)**: Switched from external CDN (which suffered from SRI integrity blocking) to bundled local KaTeX stylesheets and fonts (`/katex/katex.min.css` and `/katex/fonts/KaTeX_*.woff2`). All mathematical symbols, operators, Greek letters, and accents now render with 100% precision.
  - **Prominent Formula Sizing**: KaTeX display math enlarged to `1.28em` with `line-height: 1.5`, and inline math to `1.08em`.
  - **Typst Mathematical Typography**: Configured embedded Typst snippets with `New Computer Modern` math fonts at `16pt`, ensuring crisp, beautifully proportioned formulas.

### 1.2 Dual Math Engines (Static SSG Pre-rendering)
1. **LaTeX Rendering via KaTeX**:
   - Integrated with `remark-math` and `rehype-katex`.
   - Equations (both `$inline$` and `$$display$$`) are transformed into static HTML `<span class="katex">` structures at build time.
   - Zero runtime JS needed to read complex mathematical equations.
2. **Typst Rendering (Inline & Standalone)**:
   - **Embedded Blocks**: Markdown code blocks tagged with ````typst ```` are parsed by a custom remark plugin (`src/plugins/remark-typst.mjs`) and compiled to responsive vector SVGs via the native system `typst` CLI.
   - **Standalone `.typ` Documents**: Standalone documents stored in `src/content/typst/` (e.g. `wave-mechanics-intro.typ`) are automatically:
     - Parsed for metadata (`// title:`, `// date:`, `// description:`, `// tags:`).
     - Compiled to vector SVG page(s) for the web reading experience.
     - Compiled to downloadable PDFs (`/typst-pdf/[slug].pdf`).
     - Displayed alongside blog posts in the writing archive and RSS feed.

### 1.3 Progressive Enhancement & Dual Theming
- **No-JS Default**: Relies on CSS `@media (prefers-color-scheme: dark)` to automatically match the reader's operating system preferences.
- **Interactive Switcher**: When JavaScript is active, users can manually switch between light and dark modes. The selection persists in `localStorage` without Flash of Unstyled Content (FOUC).
- **Inverted Dark Mode for Math**: Typst vector SVGs automatically adapt in dark mode to ensure white-on-dark contrast.

### 1.4 Front Page & Content Systems
- **Header**: Navigation (`Home`, `Blog`, `Projects`) with theme toggle.
- **Front Page (`/`)**:
  - Name: **Alberto Defendi**
  - Minimalist avatar and concise biography.
  - Recent posts list combining both Markdown and Typst articles.
  - Featured projects grid.
- **Blog Archive (`/blog`)**: Unified listing with date formatting and format tags (`Typst`, `LaTeX`).
- **Projects Page (`/projects`)**: Full catalogue with tags, live links, and GitHub repositories.
- **RSS 2.0 Feed (`/rss.xml`)**: Automatic RSS feed generator for syndication.
- **Deployment**: Ready-to-deploy `.github/workflows/deploy.yml` with Typst and Bun for GitHub Pages.

---

## 2. Verification & Validation Results

### 2.1 Type & Diagnostic Checks
```bash
$ bun x astro check
Result (20 files):
- 0 errors
- 0 warnings
- 0 hints
```

### 2.2 Production Build Verification
```bash
$ bun run build
output: "static"
directory: /home/alberto/Data/repo/new-website/dist/
generating static routes:
  ├─ /404.html
  ├─ /blog/hello-world/index.html
  ├─ /blog/latex-mathematics/index.html
  ├─ /blog/typst-in-markdown/index.html
  ├─ /blog/index.html
  ├─ /index.html
  ├─ /projects/index.html
  ├─ /rss.xml
  └─ /typst/wave-mechanics-intro/index.html
8 page(s) built in 1.87s. Complete!
```

### 2.3 Asset Auditing
- `dist/_astro/_slug_.*.css`: **5.9 KB**
- `dist/index.html`: **9.3 KB**
- `dist/typst-pdf/wave-mechanics-intro.pdf`: **34 KB**
- JavaScript bundle transfers: **0 KB**

---

## 3. How to Use & Extend

### Adding a New Markdown Post
Create a `.md` or `.mdx` file in `src/content/blog/my-post.md`:
```markdown
---
title: "My New Article"
description: "A short synopsis."
pubDate: 2026-10-26
tags: ["Math", "LaTeX"]
---

Here is some math: $\int_0^1 x^2 dx = \frac{1}{3}$.

```typst
$ sum_(k=1)^oo 1/k^2 = pi^2 / 6 $
```
```

### Adding a Standalone Typst Paper
Create a `.typ` file in `src/content/typst/my-paper.typ`:
```typst
// title: Exploring Quantum States
// date: 2026-10-26
// description: Detailed theoretical exploration.
// tags: Physics, Typst

#set page(paper: "a4", margin: 2.5cm)

= Introduction
Your publication content here...
```
The site automatically builds the web view and PDF on the next `bun run build`.

### Running Locally
```bash
bun run dev
```
Preview the site at `http://localhost:4321`.

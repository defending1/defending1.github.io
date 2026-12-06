import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import { visit } from 'unist-util-visit';

const svgCache = new Map();

/**
 * Remark plugin to compile ```typst code blocks to inline SVGs at build time.
 */
export default function remarkTypst() {
  return (tree) => {
    visit(tree, 'code', (node) => {
      if (node.lang !== 'typst' && node.lang !== 'typ') return;

      const code = node.value.trim();
      const hash = crypto.createHash('sha256').update(code).digest('hex');

      let svg = svgCache.get(hash);
      if (!svg) {
        try {
          const preamble = hasPageSet
            ? ''
            : '#set page(width: auto, height: auto, margin: (x: 0.6em, y: 0.5em))\n#set text(size: 16pt, font: "New Computer Modern")\n';
          const fullInput = preamble + code;

          svg = execFileSync('typst', ['compile', '--format', 'svg', '-', '-'], {
            input: fullInput,
            encoding: 'utf-8',
            maxBuffer: 10 * 1024 * 1024,
          });

          svgCache.set(hash, svg);
        } catch (err) {
          console.error('[remark-typst] Error compiling Typst snippet:\n', err.message);
          // Fallback to error message or keep code block
          node.type = 'html';
          node.value = `<div class="typst-error"><pre><code>Typst Compilation Error: ${err.message}</code></pre></div>`;
          return;
        }
      }

      node.type = 'html';
      node.value = `<div class="typst-container" role="img" aria-label="Typst render">${svg}</div>`;
    });
  };
}

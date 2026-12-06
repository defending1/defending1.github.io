import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export interface TypstDocument {
  slug: string;
  title: string;
  description: string;
  pubDate: Date;
  tags: string[];
  pages: string[]; // SVG markup for each page
  pdfUrl: string;
  sourceContent: string;
}

const TYPST_DIR = path.resolve('src/content/typst');
const PDF_OUTPUT_DIR = path.resolve('public/typst-pdf');

let cachedDocs: TypstDocument[] | null = null;

export function getAllTypstDocuments(): TypstDocument[] {
  if (cachedDocs) {
    return cachedDocs;
  }

  if (!fs.existsSync(TYPST_DIR)) {
    return [];
  }

  // Ensure public/typst-pdf directory exists
  if (!fs.existsSync(PDF_OUTPUT_DIR)) {
    fs.mkdirSync(PDF_OUTPUT_DIR, { recursive: true });
  }

  const files = fs.readdirSync(TYPST_DIR).filter((f: string) => f.endsWith('.typ'));
  const docs: TypstDocument[] = [];

  for (const file of files) {
    const filePath = path.join(TYPST_DIR, file);
    const slug = path.basename(file, '.typ');
    const content = fs.readFileSync(filePath, 'utf-8');

    // Extract metadata from comments or document properties
    let title = slug.replace(/[-_]/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
    let description = 'Standalone Typst document compiled with Typst.';
    let pubDate = new Date();
    let tags: string[] = ['Typst'];

    const lines = content.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('// title:')) {
        title = trimmed.replace('// title:', '').trim();
      } else if (trimmed.startsWith('// description:')) {
        description = trimmed.replace('// description:', '').trim();
      } else if (trimmed.startsWith('// date:')) {
        const d = new Date(trimmed.replace('// date:', '').trim());
        if (!isNaN(d.getTime())) pubDate = d;
      } else if (trimmed.startsWith('// tags:')) {
        tags = trimmed
          .replace('// tags:', '')
          .split(',')
          .map((t: string) => t.trim())
          .filter(Boolean);
      } else if (trimmed.startsWith('#set document(title:')) {
        const match = trimmed.match(/#set\s+document\s*\(\s*title:\s*["']([^"']+)["']/);
        if (match) title = match[1];
      }
    }

    // Compile to PDF
    const pdfPath = path.join(PDF_OUTPUT_DIR, `${slug}.pdf`);
    try {
      execFileSync('typst', ['compile', filePath, pdfPath]);
      const distDir = path.resolve('dist');
      if (fs.existsSync(distDir)) {
        const distPdfDir = path.join(distDir, 'typst-pdf');
        if (!fs.existsSync(distPdfDir)) fs.mkdirSync(distPdfDir, { recursive: true });
        fs.copyFileSync(pdfPath, path.join(distPdfDir, `${slug}.pdf`));
      }
    } catch (err: any) {
      console.warn(`[typst] Failed to compile PDF for ${file}:`, err.message);
    }

    // Compile to SVG pages in a temporary directory
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `typst-${slug}-`));
    const svgTemplate = path.join(tempDir, 'page-{p}.svg');
    const pages: string[] = [];

    try {
      execFileSync('typst', ['compile', filePath, svgTemplate]);
      const svgFiles = fs
        .readdirSync(tempDir)
        .filter((f: string) => f.startsWith('page-') && f.endsWith('.svg'))
        .sort((a: string, b: string) => {
          const numA = parseInt(a.replace('page-', '').replace('.svg', ''), 10);
          const numB = parseInt(b.replace('page-', '').replace('.svg', ''), 10);
          return numA - numB;
        });

      for (const svgFile of svgFiles) {
        pages.push(fs.readFileSync(path.join(tempDir, svgFile), 'utf-8'));
      }
    } catch (err: any) {
      console.error(`[typst] Failed to compile SVGs for ${file}:`, err.message);
      pages.push(`<div class="typst-error"><p>Failed to compile Typst document: ${err.message}</p></div>`);
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }

    docs.push({
      slug,
      title,
      description,
      pubDate,
      tags,
      pages,
      pdfUrl: `/typst-pdf/${slug}.pdf`,
      sourceContent: content,
    });
  }

  // Sort newest first
  cachedDocs = docs.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
  return cachedDocs;
}

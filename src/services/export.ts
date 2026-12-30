import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { Category, Snippet } from '@/types';

export function fileTypeOf(s: Snippet): 'HTML' | 'HTML+CSS' | 'HTML+CSS+JS' {
  if (s.js.trim()) return 'HTML+CSS+JS';
  if (s.css.trim()) return 'HTML+CSS';
  return 'HTML';
}

export function combinedHtml(s: Snippet): string {
  const style = s.css.trim() ? `\n  <style>\n${s.css}\n  </style>` : '';
  const script = s.js.trim() ? `\n  <script>\n${s.js}\n  </script>` : '';
  return s.html.trim().toLowerCase().startsWith('<!doctype')
    ? s.html
    : `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${s.title}</title>${style}\n</head>\n<body>\n${s.html}${script}\n</body>\n</html>`;
}

export function combinedCss(s: Snippet): string {
  return s.css;
}

export function combinedJs(s: Snippet): string {
  return s.js;
}

function readme(s: Snippet): string {
  return [
    `Title: ${s.title}`,
    s.description ? `Description: ${s.description}` : '',
    s.sourceUrl ? `Source: ${s.sourceUrl}` : '',
    `Version: ${s.version}`,
    s.tags.length ? `Tags: ${s.tags.map((t) => '#' + t).join(' ')}` : '',
    `Updated: ${new Date(s.updatedAt).toLocaleString()}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export async function downloadZipAll(s: Snippet): Promise<void> {
  const zip = new JSZip();
  if (s.html.trim()) zip.file('index.html', s.html);
  if (s.css.trim()) zip.file('style.css', s.css);
  if (s.js.trim()) zip.file('script.js', s.js);
  zip.file('README.txt', readme(s));
  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, `${slug(s.title)}.zip`);
}

export async function downloadSingleFileRaw(s: Snippet, kind: 'html' | 'css' | 'js'): Promise<void> {
  const content = kind === 'html' ? s.html : kind === 'css' ? s.css : s.js;
  const name = kind === 'html' ? 'index.html' : kind === 'css' ? 'style.css' : 'script.js';
  saveAs(new Blob([content], { type: 'text/plain;charset=utf-8' }), name);
}

export async function downloadSingleFileZip(s: Snippet, kind: 'html' | 'css' | 'js'): Promise<void> {
  const content = kind === 'html' ? s.html : kind === 'css' ? s.css : s.js;
  const name = kind === 'html' ? 'index.html' : kind === 'css' ? 'style.css' : 'script.js';
  const zip = new JSZip();
  zip.file(name, content);
  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, `${name}.zip`);
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'snippet';
}

export function openInNewTab(s: Snippet): void {
  const blob = new Blob([combinedHtml(s)], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export interface BackupPayload {
  app: 'codevault';
  version: 1;
  exportedAt: number;
  snippets: Snippet[];
  categories: Category[];
}

export function buildBackup(snippets: Snippet[], categories: Category[]): BackupPayload {
  return { app: 'codevault', version: 1, exportedAt: Date.now(), snippets, categories };
}

export async function exportJson(snippets: Snippet[], categories: Category[]): Promise<void> {
  const payload = buildBackup(snippets, categories);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  saveAs(blob, `codevault-backup-${new Date().toISOString().slice(0, 10)}.json`);
}

export function parseBackup(text: string): BackupPayload {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Not a valid JSON file.');
  }
  const p = data as Partial<BackupPayload>;
  if (p.app !== 'codevault' || !Array.isArray(p.snippets) || !Array.isArray(p.categories)) {
    throw new Error('This file is not a CodeVault backup.');
  }
  for (const s of p.snippets) {
    if (typeof s.id !== 'string' || typeof s.title !== 'string') {
      throw new Error('Backup contains invalid snippet records.');
    }
  }
  return data as BackupPayload;
}

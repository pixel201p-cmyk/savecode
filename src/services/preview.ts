import type { Snippet } from '@/types';

export interface PreviewSource {
  html: string;
  css: string;
  js: string;
}

export function getPreviewSource(s: Snippet): PreviewSource {
  if (s.previewMode === 'custom') {
    return {
      html: s.previewCustomHtml || s.html,
      css: s.previewCustomCss || s.css,
      js: s.previewCustomJs || s.js,
    };
  }
  return { html: s.html, css: s.css, js: s.js };
}

function usesTailwind(src: PreviewSource): boolean {
  return /@tailwind|@apply|tailwind\.config|class=["'][^"']*\b(?:bg-|text-|rounded-|flex|grid|p-|m-|w-|h-|shadow-)/i.test(`${src.html}\n${src.css}`);
}

function tailwindHead(src: PreviewSource): string {
  if (!usesTailwind(src)) return '';
  return `<script>tailwind = { config: { darkMode: 'class', theme: { extend: {} } } };</script>
<script src="https://cdn.tailwindcss.com"></script>`;
}

export function buildPreviewDocument(src: PreviewSource): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
${tailwindHead(src)}
<style>
  html, body { width: 100%; height: 100%; min-height: 100%; margin: 0; overflow: hidden; }
  body { box-sizing: border-box; display: flex; align-items: center; justify-content: center; }
  body > * { max-width: 100%; }
  ${src.css}
</style>
</head>
<body>
${src.html}
<script>
  try { ${src.js} } catch (e) { console.error(e); }
</script>
</body>
</html>`;
}

export function buildLiveDocument(src: PreviewSource, scriptTags = true): string {
  const script = scriptTags && src.js.trim() ? `<script>\n${src.js}\n</script>` : '';
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${tailwindHead(src)}
<style>
${src.css}
</style>
</head>
<body>
${src.html}
${script}
</body>
</html>`;
}

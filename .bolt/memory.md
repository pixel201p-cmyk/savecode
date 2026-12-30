# Project memory

## Product intent & audience

- **CodeVault**: code snippet manager (Vite + React + Tailwind) for developers to store, preview, organize, and export HTML/CSS/JS snippets.
- Core workflow: snippet cards with hover-to-run live previews → split-screen editor → export/copy/backup. All data client-side in IndexedDB (Dexie); app self-seeds 8 sample snippets, including an "Editorial Image Card" with the user's reference card code.

## Brand personality & voice

- Tool-like, competent, developer-focused; feedback-rich corner toasts after each action.
- UI copy in Vietnamese.

## Visual design & UX direction

- **Card visual style:** large border radius (~2.5rem), dark/black backdrop behind image, grayscale + contrast image that zooms (scale-110, slow duration) on card hover, large bold title, muted gray description, editorial footer (read-time/version left, actions right), slight card lift + deep shadow on hover. Inter, editorial blog-card inspiration.
- **Card preview behavior (confirmed):** normal state shows a static thumbnail from `previewImageUrl` — no iframe created. On hover, thumbnail hides and an iframe runs the snippet's current HTML/CSS/JS; iframe destroyed immediately on mouse-leave to free resources. Tailwind CDN enables Tailwind snippets inside iframes.
- Sidebar workspaces: *In Progress* (Draft), *Archive*, *Trash* (restore or permanent delete).
- Split-screen editor: HTML/CSS/JS tabs (CodeMirror with built-in themes only), "Metadata & Preview" tab, live preview pane with 300ms debounce and Desktop/Tablet/Mobile toggles; autosave on typing.
- Export: zip + README, individual files, individually zipped; per-type copy + "Copy Combined HTML". Open in new tab via Blob URL.
- Pin, filter, sort, search (including source-code search toggle). Dynamic categories (custom icon/color; delete → "Uncategorized"). JSON backup/restore with Merge/Overwrite + validation.

## Decisions, constraints & rationale

- Dexie/IndexedDB persistence, no backend/auth.
- Static-thumbnail-by-default card mode: lightweight migration ensures existing "Earth" sample card in IndexedDB gets a `previewImageUrl` without overwriting user-edited code; new seeds ship with thumbnail configured.
- Hover iframes lazily created/torn down; built-in CodeMirror themes only (no extra theme packages — earlier `@uiw/codemirror-theme-dark` import was removed).
- Typecheck, lint, and production build verified clean.
- Destructive actions gated: file validation on restore; permanent delete only from Trash.

## Open questions & assumptions

- Single-user, local-browser usage; no sync/multi-device story.
- Whether the editorial card style should be default for all snippets or coexist with other card styles is unconfirmed.
- Trash retention policy unspecified.
- Vietnamese UI long-term / i18n needs unconfirmed.
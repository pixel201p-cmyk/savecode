# Project memory

## Product intent & audience

- **CodeVault**: code snippet manager (Vite + React + Tailwind) for developers to store, preview, organize, and export HTML/CSS/JS snippets.
- Core workflow: snippet cards → split-screen editor → export/copy/backup. All data client-side in IndexedDB (Dexie); app self-seeds 8 sample snippets, including an "Editorial Image Card" with the user's reference card code.

## Brand personality & voice

- Tool-like, competent, developer-focused; feedback-rich corner toasts after each action.
- UI copy in Vietnamese.

## Visual design & UX direction

- **Card visual style:** large border radius (~2.5rem), dark/black backdrop, large bold title, muted gray description, editorial footer (read-time/version left, actions right), slight card lift + deep shadow on hover. Inter, editorial blog-card inspiration.
- **Card default state (current, replaces thumbnail approach):** no static thumbnail/iframe by default — card shows the snippet's source code rendered statically (compact HTML/CSS/JS display).
- **Card hover behavior (confirmed twice):** on hover, static code hides, an iframe runs the snippet's current HTML/CSS/JS, sized to fill the whole card with content centered — must not appear off-center or offset to one side (earlier fixed 400×300 frame caused misalignment). Iframe destroyed on mouse-leave to free resources; Tailwind CDN enables Tailwind snippets inside iframes.
- Sidebar workspaces: *In Progress* (Draft), *Archive*, *Trash* (restore or permanent delete).
- Split-screen editor: HTML/CSS/JS tabs (CodeMirror with built-in themes only), "Metadata & Preview" tab, live preview pane with 300ms debounce and Desktop/Tablet/Mobile toggles; autosave on typing.
- Export: zip + README, individual files, individually zipped; per-type copy + "Copy Combined HTML". Open in new tab via Blob URL.
- Pin, filter, sort, search (including source-code search toggle). Dynamic categories (custom icon/color; delete → "Uncategorized"). JSON backup/restore with Merge/Overwrite + validation.

## Decisions, constraints & rationale

- Dexie/IndexedDB persistence, no backend/auth.
- Thumbnail (`previewImageUrl`) approach deprecated: cards now render static source code instead. Earlier migration that assigned `previewImageUrl` to the "Earth" sample card is superseded for display purposes.
- Hover iframes lazily created/torn down; built-in CodeMirror themes only (no extra theme packages).
- Destructive actions gated: file validation on restore; permanent delete only from Trash.

## Open questions & assumptions

- Single-user, local-browser usage; no sync/multi-device story.
- Trash retention policy unspecified.
- Vietnamese UI long-term / i18n needs unconfirmed.
- How static code display handles very long snippets (truncation/scrolling) is not yet pinned down.
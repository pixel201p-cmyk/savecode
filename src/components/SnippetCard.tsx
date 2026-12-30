import { useState } from 'react';
import {
  Archive,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileCode,
  MousePointer2,
  Pencil,
  Pin,
  PinOff,
  Bookmark,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { Snippet } from '@/types';
import { fileTypeOf, openInNewTab, downloadZipAll, downloadSingleFileRaw, downloadSingleFileZip } from '@/services/export';
import { buildPreviewDocument, getPreviewSource, type PreviewSource } from '@/services/preview';
import { Dropdown, MenuDivider, MenuItem, MenuLabel } from '@/components/ui/Dropdown';
import type { Category } from '@/types';

interface Props {
  snippet: Snippet;
  category: Category | null;
  onEdit: () => void;
  onDuplicate: () => void;
  onTogglePin: () => void;
  onArchive: () => void;
  onBackToEditing: () => void;
  onTrash: () => void;
  onRestore: () => void;
  onDeleteForever: () => void;
  onCopy: (kind: 'html' | 'css' | 'js' | 'combined') => void;
  toast: (msg: string, kind?: 'success' | 'error' | 'info') => void;
}

const TYPE_BADGE: Record<ReturnType<typeof fileTypeOf>, { label: string; cls: string }> = {
  HTML: { label: 'HTML', cls: 'bg-orange-500/20 text-orange-300 border-orange-400/40' },
  'HTML+CSS': { label: 'HTML+CSS', cls: 'bg-brand-500/20 text-brand-300 border-brand-400/40' },
  'HTML+CSS+JS': { label: 'HTML+CSS+JS', cls: 'bg-success-500/20 text-success-400 border-success-400/40' },
};

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60_000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(ts).toLocaleDateString();
}

export function SnippetCard({
  snippet: s,
  category,
  onEdit,
  onDuplicate,
  onTogglePin,
  onArchive,
  onBackToEditing,
  onTrash,
  onRestore,
  onDeleteForever,
  onCopy,
  toast,
}: Props) {
  const [hovered, setHovered] = useState(false);
  const badge = TYPE_BADGE[fileTypeOf(s)];
  const status =
    s.status === 'trashed' ? { label: 'Trashed', cls: 'bg-danger-500/15 text-danger-400 border-danger-500/30' }
    : s.status === 'editing' ? { label: 'Draft', cls: 'bg-warning-500/15 text-warning-400 border-warning-500/30' }
    : null;

  const previewSource = getPreviewSource(s);
  const previewDoc = hovered ? buildPreviewDocument(previewSource) : null;

  return (
    <div
      className="relative min-h-[470px] w-full max-w-[360px] aspect-[0.7] card-surface !rounded-[1.75rem] !p-0 overflow-hidden group cursor-pointer transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl hover:shadow-black/50 animate-fade-in"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="absolute inset-0 overflow-hidden bg-black" onClick={onEdit}>
        {previewDoc ? (
          <iframe
            key={s.id}
            title={`preview-${s.id}`}
            sandbox="allow-scripts"
            srcDoc={previewDoc}
            className="absolute inset-0 h-full w-full border-0 pointer-events-none"
          />
        ) : (
          <StaticCodePreview source={previewSource} />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent via-45% to-black/95" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      </div>

      <div className="relative z-10 flex h-full flex-col justify-end p-6 pt-20" onClick={onEdit}>
        <div className="absolute top-4 left-4 right-4 flex gap-1.5 pointer-events-none">
          <span className={`text-[10px] font-semibold px-2 py-1 rounded-full border backdrop-blur-md ${badge.cls}`}>{badge.label}</span>
          {status && <span className={`text-[10px] font-semibold px-2 py-1 rounded-full border backdrop-blur-md ${status.cls}`}>{status.label}</span>}
          {s.isPinned && (
            <span className="text-[10px] font-semibold px-2 py-1 rounded-full border bg-warning-500/15 text-warning-300 border-warning-400/40 backdrop-blur-md flex items-center gap-1">
              <Pin className="w-2.5 h-2.5" /> Ghim
            </span>
          )}
        </div>

        {!previewDoc && (
          <span className="absolute top-4 right-4 flex items-center gap-1 text-[10px] px-2 py-1 rounded-full border border-white/15 text-slate-200 bg-black/45 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
            <MousePointer2 className="w-3 h-3" /> Rê chuột để chạy
          </span>
        )}

        <div className="mt-auto">
          <h3 className="text-[22px] font-bold leading-[1.12] tracking-tight text-white drop-shadow-md mb-3">
            {s.title}
          </h3>
          {s.description && (
            <p className="text-[13px] text-slate-300 leading-relaxed line-clamp-3 mb-6 drop-shadow">
              {s.description}
            </p>
          )}

          <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="opacity-90 flex items-center gap-1.5">
              <Pencil className="w-3 h-3 text-slate-400" /> {timeAgo(s.updatedAt)}
            </span>
            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
              <span className="flex items-center gap-1 text-white">
                <Bookmark className="h-3.5 w-3.5 text-emerald-400 fill-emerald-400" />
                {s.isPinned ? 'Đã ghim' : s.version}
              </span>
              <CardActions
                s={s}
                onEdit={onEdit}
                onDuplicate={onDuplicate}
                onTogglePin={onTogglePin}
                onArchive={onArchive}
                onBackToEditing={onBackToEditing}
                onTrash={onTrash}
                onRestore={onRestore}
                onDeleteForever={onDeleteForever}
                onCopy={onCopy}
                toast={toast}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StaticCodePreview({ source }: { source: PreviewSource }) {
  const sections = [
    { label: 'HTML', value: source.html.trim() },
    { label: 'CSS', value: source.css.trim() },
    { label: 'JS', value: source.js.trim() },
  ];

  return (
    <div className="h-full w-full overflow-hidden bg-[#080b10] px-4 pb-24 pt-20">
      <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
        <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">Source preview</span>
        <span className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-slate-500">STATIC</span>
      </div>
      <pre className="h-full overflow-hidden whitespace-pre-wrap break-words font-mono text-[10px] leading-[1.55] text-slate-300/90">
        {sections.map((section) => (
          <span key={section.label}>
            <span className="text-brand-300">{'/* '}{section.label}{' */'}\n</span>
            <span className={section.value ? 'text-slate-300/90' : 'text-slate-600'}>{section.value || '// empty'}\n\n</span>
          </span>
        ))}
      </pre>
    </div>
  );
}

function CardActions(props: Omit<Props, 'category' | 'snippet'> & { s: Snippet }) {
  const { s, onEdit, onDuplicate, onTogglePin, onArchive, onBackToEditing, onTrash, onRestore, onDeleteForever, onCopy, toast } = props;

  const downloadMenu = (close: () => void) => (
    <>
      <MenuLabel>Download options</MenuLabel>
      <MenuItem
        icon={<FileCode />}
        label="Download All (.zip)"
        onClick={() => {
          downloadZipAll(s);
          toast(`Downloading "${s.title}.zip"`);
          close();
        }}
      />
      <MenuDivider />
      <MenuLabel>Individual files (raw)</MenuLabel>
      <div className="flex gap-1 px-1.5 pb-1">
        {(['html', 'css', 'js'] as const).map((k) => {
          const empty = k === 'html' ? !s.html.trim() : k === 'css' ? !s.css.trim() : !s.js.trim();
          return (
            <button
              key={k}
              disabled={empty}
              onClick={() => {
                downloadSingleFileRaw(s, k);
                toast(`Downloading ${k.toUpperCase()} file`);
              }}
              className={`flex-1 text-[11px] font-mono py-1.5 rounded-md border transition
                ${empty ? 'opacity-30 border-ink-600 text-slate-500' : 'border-ink-600 text-slate-300 hover:bg-ink-700 hover:text-white'}`}
            >
              {k.toUpperCase()}
            </button>
          );
        })}
      </div>
      <MenuDivider />
      <MenuLabel>Single file (.zip)</MenuLabel>
      <div className="flex gap-1 px-1.5 pb-1">
        {(['html', 'css', 'js'] as const).map((k) => {
          const empty = k === 'html' ? !s.html.trim() : k === 'css' ? !s.css.trim() : !s.js.trim();
          return (
            <button
              key={k}
              disabled={empty}
              onClick={() => {
                downloadSingleFileZip(s, k);
                toast(`Downloading ${k.toUpperCase()}.zip`);
              }}
              className={`flex-1 text-[11px] font-mono py-1.5 rounded-md border transition
                ${empty ? 'opacity-30 border-ink-600 text-slate-500' : 'border-ink-600 text-slate-300 hover:bg-ink-700 hover:text-white'}`}
            >
              {k.toUpperCase()}
            </button>
          );
        })}
      </div>
    </>
  );

  return (
    <>
      <IconBtn title="Open in new tab" onClick={() => { openInNewTab(s); toast('Opened in new tab', 'info'); }}>
        <ExternalLink className="w-3.5 h-3.5" />
      </IconBtn>
      <Dropdown trigger={<IconBtn title="Download"><Download className="w-3.5 h-3.5" /></IconBtn>}>
        {downloadMenu}
      </Dropdown>
      <Dropdown trigger={<IconBtn title="More"><Edit3 className="w-3.5 h-3.5" /></IconBtn>}>
        {(close) => (
          <>
            {s.status !== 'trashed' && (
              <MenuItem icon={<Pencil />} label="Edit snippet" onClick={() => { onEdit(); close(); }} />
            )}
            <MenuItem
              icon={<Copy />}
              label="Duplicate"
              onClick={() => { onDuplicate(); close(); }}
            />
            {s.status === 'archived' ? (
              <MenuItem icon={<Undo2 />} label="Move back to Editing" onClick={() => { onBackToEditing(); close(); }} />
            ) : s.status === 'editing' ? (
              <MenuItem icon={<Archive />} label="Move to Archive" onClick={() => { onArchive(); close(); }} />
            ) : (
              <MenuItem icon={<Undo2 />} label="Restore" onClick={() => { onRestore(); close(); }} />
            )}
            {s.status !== 'trashed' && (
              <MenuItem
                icon={s.isPinned ? <PinOff /> : <Pin />}
                label={s.isPinned ? 'Unpin' : 'Pin to top'}
                onClick={() => { onTogglePin(); close(); }}
              />
            )}
            <MenuDivider />
            <MenuLabel>Copy code</MenuLabel>
            <MenuItem icon={<Copy />} label="Copy HTML" onClick={() => { onCopy('html'); close(); }} />
            <MenuItem icon={<Copy />} label="Copy CSS" onClick={() => { onCopy('css'); close(); }} disabled={!s.css.trim()} />
            <MenuItem icon={<Copy />} label="Copy JS" onClick={() => { onCopy('js'); close(); }} disabled={!s.js.trim()} />
            <MenuItem icon={<FileCode />} label="Copy Combined HTML" onClick={() => { onCopy('combined'); close(); }} />
            <MenuDivider />
            {s.status === 'trashed' ? (
              <MenuItem icon={<Trash2 />} label="Delete permanently" danger onClick={() => { onDeleteForever(); close(); }} />
            ) : (
              <MenuItem icon={<Trash2 />} label="Move to Trash" danger onClick={() => { onTrash(); close(); }} />
            )}
          </>
        )}
      </Dropdown>
    </>
  );
}

function IconBtn({ children, title, onClick }: { children: React.ReactNode; title: string; onClick?: () => void }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-ink-700 transition light-theme:hover:bg-slate-200 light-theme:hover:text-slate-700"
    >
      {children}
    </button>
  );
}

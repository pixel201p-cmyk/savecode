import { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import type { NewSnippet, Snippet } from '@/types';
import { UNCATEGORIZED_ID } from '@/constants/defaults';
import { useCategories } from '@/hooks/useVaultData';
import { Modal } from '@/components/ui/Dropdown';

interface Props {
  snippet: Snippet;
  onChange: (patch: Partial<Snippet>) => void;
  toast: (msg: string, kind?: 'success' | 'error' | 'info') => void;
}

const PREVIEW_MODES = [
  { key: 'custom', label: 'Custom preview snippet', hint: 'Lightweight HTML/CSS/JS just for the card hover animation' },
  { key: 'source', label: 'Original source code', hint: 'Card plays the full snippet, auto-scaled down' },
  { key: 'image', label: 'Static image / GIF', hint: 'Upload a file or paste an image URL' },
] as const;

export function MetadataPanel({ snippet: s, onChange, toast }: Props) {
  const categories = useCategories();
  const [tagInput, setTagInput] = useState('');

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, '').toLowerCase();
    if (!t || s.tags.includes(t)) {
      setTagInput('');
      return;
    }
    onChange({ tags: [...s.tags, t] });
    setTagInput('');
  };

  const uploadImage = (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      toast('Image is larger than 2MB — pick a smaller file', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onChange({ previewMode: 'image', previewImageUrl: String(reader.result) });
      toast('Preview image uploaded');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Description */}
      <section>
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Description</label>
        <textarea
          value={s.description}
          onChange={(e) => onChange({ description: e.target.value })}
          rows={3}
          placeholder="What does this snippet do? Where is it useful?"
          className="input-base resize-y"
        />
      </section>

      {/* Category */}
      <section>
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Category</label>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => onChange({ categoryId: c.id })}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition
                ${s.categoryId === c.id ? 'border-transparent text-white' : 'border-ink-600 text-slate-400 hover:text-slate-200 hover:border-ink-500'}`}
              style={s.categoryId === c.id ? { backgroundColor: c.color } : undefined}
            >
              <span>{c.icon}</span> {c.name}
            </button>
          ))}
        </div>
      </section>

      {/* Tags */}
      <section>
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Tags</label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {s.tags.map((t) => (
            <span key={t} className="flex items-center gap-1 text-xs bg-brand-500/15 text-brand-300 px-2 py-0.5 rounded-full font-mono">
              #{t}
              <button onClick={() => onChange({ tags: s.tags.filter((x) => x !== t) })} className="hover:text-danger-400">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          {s.tags.length === 0 && <span className="text-xs text-slate-500">No tags yet</span>}
        </div>
        <input
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
          placeholder="Add a tag and press Enter (e.g. dark-mode)"
          className="input-base"
        />
      </section>

      {/* Source URL & Version */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Source URL</label>
          <input
            value={s.sourceUrl}
            onChange={(e) => onChange({ sourceUrl: e.target.value })}
            placeholder="https://codepen.io/..."
            className="input-base"
          />
          {s.sourceUrl && (
            <a
              href={s.sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="text-xs text-brand-400 hover:underline mt-1 inline-block"
            >
              Open reference link ↗
            </a>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Version</label>
          <input
            value={s.version}
            onChange={(e) => onChange({ version: e.target.value })}
            placeholder="v1.0"
            className="input-base font-mono"
          />
        </div>
      </section>

      {/* Preview configuration */}
      <section className="card-surface p-4">
        <h3 className="text-sm font-semibold text-slate-200 light-theme:text-slate-800 mb-1">Card preview</h3>
        <p className="text-xs text-slate-500 mb-3">Choose what people see when this snippet's card is hovered in the vault.</p>
        <div className="space-y-2">
          {PREVIEW_MODES.map((m) => (
            <label
              key={m.key}
              className={`flex items-start gap-3 p-2.5 rounded-lg border cursor-pointer transition
                ${s.previewMode === m.key ? 'border-brand-500/60 bg-brand-500/10' : 'border-ink-600 hover:border-ink-500 light-theme:border-slate-300'}`}
            >
              <input
                type="radio"
                name="previewMode"
                checked={s.previewMode === m.key}
                onChange={() => onChange({ previewMode: m.key })}
                className="mt-0.5 accent-brand-500"
              />
              <div>
                <div className="text-sm text-slate-200 light-theme:text-slate-800">{m.label}</div>
                <div className="text-[11px] text-slate-500">{m.hint}</div>
              </div>
            </label>
          ))}
        </div>

        {s.previewMode === 'custom' && (
          <div className="mt-3 grid grid-cols-1 gap-2">
            <textarea
              value={s.previewCustomHtml}
              onChange={(e) => onChange({ previewCustomHtml: e.target.value })}
              rows={3}
              placeholder="Preview HTML (falls back to main HTML if empty)"
              className="input-base font-mono text-xs"
            />
            <textarea
              value={s.previewCustomCss}
              onChange={(e) => onChange({ previewCustomCss: e.target.value })}
              rows={3}
              placeholder="Preview CSS (falls back to main CSS if empty)"
              className="input-base font-mono text-xs"
            />
            <textarea
              value={s.previewCustomJs}
              onChange={(e) => onChange({ previewCustomJs: e.target.value })}
              rows={3}
              placeholder="Preview JS — keep it a short looping animation (falls back to main JS if empty)"
              className="input-base font-mono text-xs"
            />
          </div>
        )}

        {s.previewMode === 'image' && (
          <div className="mt-3 space-y-2">
            <input
              value={s.previewImageUrl.startsWith('data:') ? '' : s.previewImageUrl}
              onChange={(e) => onChange({ previewImageUrl: e.target.value })}
              placeholder="Paste image URL (https://...)"
              className="input-base"
            />
            <label className="btn-secondary cursor-pointer !py-1.5 text-xs w-fit">
              <Upload className="w-3.5 h-3.5" /> Upload image (max 2MB)
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])}
              />
            </label>
            {s.previewImageUrl && (
              <div className="relative w-40 rounded-lg overflow-hidden border border-ink-600">
                <img src={s.previewImageUrl} alt="Preview" className="w-full h-24 object-cover" />
                <button
                  onClick={() => onChange({ previewImageUrl: '' })}
                  className="absolute top-1 right-1 p-0.5 bg-black/60 rounded text-white hover:bg-danger-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Status */}
      <section>
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Status</label>
        <div className="flex gap-1.5">
          {(
            [
              { key: 'editing', label: 'In Progress' },
              { key: 'archived', label: 'Archive' },
            ] as const
          ).map((st) => (
            <button
              key={st.key}
              onClick={() => onChange({ status: st.key })}
              className={`px-3 py-1.5 rounded-lg text-xs border transition
                ${s.status === st.key ? 'bg-brand-600 border-brand-600 text-white' : 'border-ink-600 text-slate-400 hover:text-slate-200'}`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function NewSnippetModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (data: NewSnippet) => void;
}) {
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<'editing' | 'archived'>('editing');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setTitle('');
      setStatus('editing');
      setError('');
    }
  }, [open]);

  const submit = () => {
    if (!title.trim()) {
      setError('Please give the snippet a title.');
      return;
    }
    onCreate({
      title: title.trim(),
      description: '',
      status,
      categoryId: UNCATEGORIZED_ID,
      tags: [],
      sourceUrl: '',
      version: 'v1.0',
      html: '',
      css: '',
      js: '',
      previewMode: 'source',
      previewCustomHtml: '',
      previewCustomCss: '',
      previewCustomJs: '',
      previewImageUrl: '',
      isPinned: false,
      trashedAt: null,
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="New Snippet">
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Title</label>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="e.g. Glassmorphism Card"
            className="input-base"
          />
          {error && <p className="text-xs text-danger-400 mt-1">{error}</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Save to</label>
          <div className="flex gap-1.5">
            <button
              onClick={() => setStatus('editing')}
              className={`flex-1 py-2 rounded-lg text-xs border transition ${status === 'editing' ? 'bg-brand-600 border-brand-600 text-white' : 'border-ink-600 text-slate-400'}`}
            >
              In Progress (Draft)
            </button>
            <button
              onClick={() => setStatus('archived')}
              className={`flex-1 py-2 rounded-lg text-xs border transition ${status === 'archived' ? 'bg-brand-600 border-brand-600 text-white' : 'border-ink-600 text-slate-400'}`}
            >
              Archive (Vault)
            </button>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={submit} className="btn-primary">
            Create & Edit
          </button>
        </div>
      </div>
    </Modal>
  );
}

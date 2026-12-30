import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowDownWideNarrow, Plus, Search, SlidersHorizontal } from 'lucide-react';
import type { Category, NewSnippet, Snippet, SortOption } from '@/types';
import { db, initDatabase, getTheme, setTheme } from '@/services/db';
import { fileTypeOf } from '@/services/export';
import { useCategoryCounts, useAllTags } from '@/hooks/useVaultData';
import { useToasts } from '@/hooks/useToasts';
import { ToastStack } from '@/components/ui/ToastStack';
import { Sidebar, CategoryModal, type VaultSection } from '@/components/Sidebar';
import { SnippetCard } from '@/components/SnippetCard';
import { SnippetEditor } from '@/components/SnippetEditor';
import { NewSnippetModal } from '@/components/MetadataPanel';
import { BackupModal } from '@/components/BackupModal';
import { Dropdown, MenuDivider, MenuItem, MenuLabel } from '@/components/ui/Dropdown';

const SORTS: { key: SortOption; label: string }[] = [
  { key: 'newest', label: 'Newest first' },
  { key: 'oldest', label: 'Oldest first' },
  { key: 'recently-updated', label: 'Recently updated' },
  { key: 'name-asc', label: 'Name A → Z' },
  { key: 'name-desc', label: 'Name Z → A' },
  { key: 'pinned-first', label: 'Pinned first' },
];

const FILE_TYPES = ['HTML only', 'HTML+CSS', 'HTML+CSS+JS'] as const;

const EMPTY_SNIPPETS: Snippet[] = [];

const STATUS_FOR: Record<VaultSection, Snippet['status']> = {
  'in-progress': 'editing',
  archive: 'archived',
  trash: 'trashed',
};

export default function App() {
  const { toasts, push, dismiss } = useToasts();
  const [ready, setReady] = useState(false);
  const [theme, setThemeState] = useState<'dark' | 'light'>('dark');

  const [section, setSection] = useState<VaultSection>('in-progress');
  const [activeCategory, setActiveCategory] = useState<string | 'all'>('all');
  const [search, setSearch] = useState('');
  const [searchCode, setSearchCode] = useState(false);
  const [sort, setSort] = useState<SortOption>('recently-updated');
  const [fileTypeFilter, setFileTypeFilter] = useState<string | null>(null);
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showBackup, setShowBackup] = useState(false);
  const [categoryModal, setCategoryModal] = useState<{ open: boolean; editing: Category | null }>({ open: false, editing: null });
  const [confirmDelete, setConfirmDelete] = useState<{ snippet: Snippet } | null>(null);
  const [confirmCatDelete, setConfirmCatDelete] = useState<Category | null>(null);

  useEffect(() => {
    initDatabase().then(async () => {
      setThemeState(await getTheme());
      setReady(true);
    });
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('light-theme', theme === 'light');
    document.body.className = theme === 'light' ? 'light-theme' : '';
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setThemeState(next);
    setTheme(next);
  };

  const snippets = useLiveQuery(() => db.snippets.toArray(), [], undefined) ?? EMPTY_SNIPPETS;
  const { counts, categories } = useCategoryCounts();
  const allTags = useAllTags();

  const sectionCounts = useMemo(
    () => ({
      inProgress: snippets.filter((s) => s.status === 'editing').length,
      archive: snippets.filter((s) => s.status === 'archived').length,
      trash: snippets.filter((s) => s.status === 'trashed').length,
    }),
    [snippets],
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = snippets.filter((s) => s.status === STATUS_FOR[section]);

    if (section !== 'trash' && activeCategory !== 'all') {
      list = list.filter((s) => s.categoryId === activeCategory);
    }
    if (fileTypeFilter) {
      list = list.filter((s) => fileTypeOf(s) === fileTypeFilter);
    }
    if (tagFilter) {
      list = list.filter((s) => s.tags.includes(tagFilter));
    }
    if (q) {
      list = list.filter((s) => {
        const inMeta =
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q));
        const inCode = searchCode && (s.html.toLowerCase().includes(q) || s.css.toLowerCase().includes(q) || s.js.toLowerCase().includes(q));
        return inMeta || inCode;
      });
    }

    const sorted = [...list].sort((a, b) => {
      switch (sort) {
        case 'newest': return b.createdAt - a.createdAt;
        case 'oldest': return a.createdAt - b.createdAt;
        case 'recently-updated': return b.updatedAt - a.updatedAt;
        case 'name-asc': return a.title.localeCompare(b.title);
        case 'name-desc': return b.title.localeCompare(a.title);
        case 'pinned-first': return Number(b.isPinned) - Number(a.isPinned) || b.updatedAt - a.updatedAt;
      }
    });
    // Pinned always float to the top regardless of chosen sort
    if (section !== 'trash') {
      sorted.sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
    }
    return sorted;
  }, [snippets, section, activeCategory, search, searchCode, sort, fileTypeFilter, tagFilter]);

  const editing = editingId ? snippets.find((s) => s.id === editingId) ?? null : null;

  /* ---------- mutations ---------- */

  const patchSnippet = async (id: string, patch: Partial<Snippet>) => {
    await db.snippets.update(id, { ...patch, updatedAt: Date.now() });
  };

  const createSnippet = async (data: NewSnippet) => {
    const id = crypto.randomUUID();
    const now = Date.now();
    await db.snippets.put({ ...data, id, createdAt: now, updatedAt: now });
    setSection(data.status === 'editing' ? 'in-progress' : 'archive');
    setActiveCategory('all');
    setEditingId(id);
    push(`"${data.title}" created`);
  };

  const duplicate = async (s: Snippet) => {
    const id = crypto.randomUUID();
    const now = Date.now();
    await db.snippets.put({ ...s, title: `${s.title} (copy)`, id, isPinned: false, createdAt: now, updatedAt: now });
    push(`Duplicated "${s.title}"`);
  };

  const moveTo = async (s: Snippet, status: Snippet['status']) => {
    await db.snippets.update(s.id, { status, trashedAt: status === 'trashed' ? Date.now() : null, updatedAt: Date.now() });
    push(
      status === 'archived' ? `"${s.title}" moved to Archive`
      : status === 'editing' ? `"${s.title}" moved back to In Progress`
      : `"${s.title}" moved to Trash`,
      status === 'trashed' ? 'info' : 'success',
    );
  };

  const deleteForever = async (s: Snippet) => {
    await db.snippets.delete(s.id);
    push(`"${s.title}" deleted permanently`, 'info');
  };

  const togglePin = async (s: Snippet) => {
    await db.snippets.update(s.id, { isPinned: !s.isPinned });
    push(s.isPinned ? 'Unpinned' : 'Pinned to top', 'info');
  };

  const copyCode = async (s: Snippet, kind: 'html' | 'css' | 'js' | 'combined') => {
    const text = kind === 'combined'
      ? buildCombined(s)
      : kind === 'html' ? s.html : kind === 'css' ? s.css : s.js;
    await navigator.clipboard.writeText(text);
    push(kind === 'combined' ? 'Combined HTML copied' : `${kind.toUpperCase()} copied`);
  };

  const saveCategory = async (name: string, icon: string, color: string) => {
    const { editing: cat } = categoryModal;
    if (cat) {
      await db.categories.update(cat.id, { name, icon, color });
      push('Category updated');
    } else {
      await db.categories.put({ id: crypto.randomUUID(), name, icon, color, createdAt: Date.now() });
      push(`Category "${name}" created`);
    }
    setCategoryModal({ open: false, editing: null });
  };

  const deleteCategory = async (cat: Category) => {
    const affected = await db.snippets.where('categoryId').equals(cat.id).toArray();
    await db.transaction('rw', db.snippets, db.categories, async () => {
      await Promise.all(affected.map((s) => db.snippets.update(s.id, { categoryId: 'cat-uncategorized' })));
      await db.categories.delete(cat.id);
    });
    if (activeCategory === cat.id) setActiveCategory('all');
    push(`"${cat.name}" deleted — ${affected.length} snippet(s) moved to Uncategorized`, 'info');
    setConfirmCatDelete(null);
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 animate-pulse" />
          <span className="text-sm text-slate-500">Opening your vault…</span>
        </div>
      </div>
    );
  }

  if (editing) {
    return (
      <div className="h-screen overflow-hidden">
        <SnippetEditor
          snippet={editing}
          theme={theme}
          onChange={(patch) => patchSnippet(editing.id, patch)}
          onBack={() => setEditingId(null)}
          toast={push}
        />
        <ToastStack toasts={toasts} dismiss={dismiss} />
      </div>
    );
  }

  const emptyState =
    section === 'trash'
      ? 'Trash is empty. Deleted snippets land here first.'
      : search || fileTypeFilter || tagFilter
        ? 'No snippets match your search or filters.'
        : section === 'in-progress'
          ? 'Nothing in progress. Start a new snippet or move one back from the Archive.'
          : 'Archive is empty. Finish a draft and move it here.';

  return (
    <div className="h-screen flex overflow-hidden">
      <Sidebar
        section={section}
        onSection={setSection}
        activeCategory={activeCategory}
        onCategory={setActiveCategory}
        categories={categories}
        counts={counts}
        sectionCounts={sectionCounts}
        onManageCategory={(cat) => setCategoryModal({ open: true, editing: cat === 'new' ? null : cat })}
        onDeleteCategory={(cat) => setConfirmCatDelete(cat)}
        onOpenBackup={() => setShowBackup(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-14 shrink-0 flex items-center gap-3 px-4 border-b border-ink-700 light-theme:border-slate-200 bg-ink-900 light-theme:bg-white">
          <h1 className="text-sm font-semibold text-slate-100 light-theme:text-slate-900 whitespace-nowrap">
            {section === 'trash' ? 'Trash' : section === 'in-progress' ? 'In Progress' : 'Archive'}
          </h1>
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, description, #tags…"
              className="input-base !pl-9 !py-1.5"
            />
          </div>
          <label className="hidden md:flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer select-none whitespace-nowrap">
            <input type="checkbox" checked={searchCode} onChange={(e) => setSearchCode(e.target.checked)} className="accent-brand-500" />
            Search inside code
          </label>

          <div className="flex items-center gap-1.5 ml-auto">
            <Dropdown
              trigger={
                <button className="btn-secondary !py-1.5 !px-2.5 text-xs">
                  <ArrowDownWideNarrow className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">{SORTS.find((s) => s.key === sort)!.label}</span>
                </button>
              }
            >
              {(close) => (
                <>
                  <MenuLabel>Sort by</MenuLabel>
                  {SORTS.map((s) => (
                    <MenuItem
                      key={s.key}
                      label={s.label}
                      onClick={() => {
                        setSort(s.key);
                        close();
                      }}
                    />
                  ))}
                </>
              )}
            </Dropdown>

            <Dropdown
              trigger={
                <button className="btn-secondary !py-1.5 !px-2.5 text-xs relative">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Filters</span>
                  {(fileTypeFilter || tagFilter) && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-brand-500" />
                  )}
                </button>
              }
            >
              {(close) => (
                <>
                  <MenuLabel>File type</MenuLabel>
                  {FILE_TYPES.map((ft) => (
                    <MenuItem
                      key={ft}
                      label={ft}
                      onClick={() => {
                        setFileTypeFilter((cur) => (cur === ft ? null : ft));
                        close();
                      }}
                    />
                  ))}
                  <MenuDivider />
                  <MenuLabel>Tags</MenuLabel>
                  <div className="max-h-40 overflow-y-auto">
                    {allTags.length === 0 && <span className="px-2.5 py-1 text-xs text-slate-500 block">No tags yet</span>}
                    {allTags.map((t) => (
                      <MenuItem
                        key={t}
                        label={`#${t}`}
                        onClick={() => {
                          setTagFilter((cur) => (cur === t ? null : t));
                          close();
                        }}
                      />
                    ))}
                  </div>
                  {(fileTypeFilter || tagFilter) && (
                    <>
                      <MenuDivider />
                      <MenuItem
                        label="Clear all filters"
                        danger
                        onClick={() => {
                          setFileTypeFilter(null);
                          setTagFilter(null);
                          close();
                        }}
                      />
                    </>
                  )}
                </>
              )}
            </Dropdown>

            <button onClick={() => setShowNewModal(true)} className="btn-primary !py-1.5 !px-3 text-xs">
              <Plus className="w-3.5 h-3.5" /> New Snippet
            </button>
          </div>
        </header>

        {/* Active filter chips */}
        {(fileTypeFilter || tagFilter) && (
          <div className="flex items-center gap-2 px-4 py-2 border-b border-ink-700 light-theme:border-slate-200 bg-ink-900/50 light-theme:bg-slate-50 shrink-0">
            {fileTypeFilter && <Chip label={fileTypeFilter} onClear={() => setFileTypeFilter(null)} />}
            {tagFilter && <Chip label={`#${tagFilter}`} onClear={() => setTagFilter(null)} />}
          </div>
        )}

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {visible.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 text-slate-500">
              <div className="w-14 h-14 rounded-2xl bg-ink-800 light-theme:bg-slate-200 flex items-center justify-center text-2xl">
                {section === 'trash' ? '🗑️' : '📦'}
              </div>
              <p className="text-sm max-w-xs">{emptyState}</p>
              {section !== 'trash' && (
                <button onClick={() => setShowNewModal(true)} className="btn-secondary !py-1.5 text-xs">
                  <Plus className="w-3.5 h-3.5" /> New Snippet
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-5 justify-items-center [grid-template-columns:repeat(auto-fill,minmax(260px,1fr))]">
              {visible.map((s) => (
                <SnippetCard
                  key={s.id}
                  snippet={s}
                  category={categories.find((c) => c.id === s.categoryId) ?? null}
                  onEdit={() => setEditingId(s.id)}
                  onDuplicate={() => duplicate(s)}
                  onTogglePin={() => togglePin(s)}
                  onArchive={() => moveTo(s, 'archived')}
                  onBackToEditing={() => moveTo(s, 'editing')}
                  onTrash={() => moveTo(s, 'trashed')}
                  onRestore={() => moveTo(s, 'archived')}
                  onDeleteForever={() => setConfirmDelete({ snippet: s })}
                  onCopy={(k) => copyCode(s, k)}
                  toast={push}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Modals & overlays */}
      <NewSnippetModal open={showNewModal} onClose={() => setShowNewModal(false)} onCreate={createSnippet} />
      <CategoryModal
        open={categoryModal.open}
        editing={categoryModal.editing}
        onClose={() => setCategoryModal({ open: false, editing: null })}
        onSave={saveCategory}
      />
      <BackupModal
        open={showBackup}
        onClose={() => setShowBackup(false)}
        snippets={snippets}
        categories={categories}
        toast={push}
      />

      {confirmDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" onMouseDown={(e) => e.target === e.currentTarget && setConfirmDelete(null)}>
          <div className="card-surface !rounded-2xl p-5 max-w-sm w-full animate-scale-in">
            <h2 className="text-base font-semibold mb-2">Delete permanently?</h2>
            <p className="text-sm text-slate-400 mb-4">
              "{confirmDelete.snippet.title}" will be removed from your vault forever. This cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary">Cancel</button>
              <button
                onClick={() => {
                  deleteForever(confirmDelete.snippet);
                  setConfirmDelete(null);
                }}
                className="btn-danger"
              >
                Delete forever
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmCatDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" onMouseDown={(e) => e.target === e.currentTarget && setConfirmCatDelete(null)}>
          <div className="card-surface !rounded-2xl p-5 max-w-sm w-full animate-scale-in">
            <h2 className="text-base font-semibold mb-2">Delete "{confirmCatDelete.name}"?</h2>
            <p className="text-sm text-slate-400 mb-4">
              Snippets in this category will move to <b>Uncategorized</b> — nothing gets deleted.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmCatDelete(null)} className="btn-secondary">Cancel</button>
              <button onClick={() => deleteCategory(confirmCatDelete)} className="btn-danger">Delete category</button>
            </div>
          </div>
        </div>
      )}

      <ToastStack toasts={toasts} dismiss={dismiss} />
    </div>
  );
}

function Chip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="flex items-center gap-1.5 text-xs bg-brand-500/15 text-brand-300 px-2.5 py-1 rounded-full">
      {label}
      <button onClick={onClear} className="hover:text-white" aria-label={`Remove filter ${label}`}>×</button>
    </span>
  );
}

function buildCombined(s: Snippet): string {
  const style = s.css.trim() ? `\n<style>\n${s.css}\n</style>` : '';
  const script = s.js.trim() ? `\n<script>\n${s.js}\n</script>` : '';
  return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<title>${s.title}</title>${style}\n</head>\n<body>\n${s.html}${script}\n</body>\n</html>`;
}

import { useEffect, useState } from 'react';
import {
  Archive,
  Code2,
  Grid3X3,
  Pencil,
  Plus,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';
import type { Category } from '@/types';
import { CATEGORY_COLORS, UNCATEGORIZED_ID } from '@/constants/defaults';
import { Modal } from '@/components/ui/Dropdown';

export type VaultSection = 'in-progress' | 'archive' | 'trash';

interface Props {
  section: VaultSection;
  onSection: (s: VaultSection) => void;
  activeCategory: string | 'all';
  onCategory: (id: string | 'all') => void;
  categories: Category[];
  counts: Record<string, number>;
  sectionCounts: { inProgress: number; archive: number; trash: number };
  onManageCategory: (cat: Category | 'new') => void;
  onDeleteCategory: (cat: Category) => void;
  onOpenBackup: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function Sidebar({
  section,
  onSection,
  activeCategory,
  onCategory,
  categories,
  counts,
  sectionCounts,
  onManageCategory,
  onDeleteCategory,
  onOpenBackup,
  theme,
  onToggleTheme,
}: Props) {
  const sections: { key: VaultSection; label: string; icon: typeof Pencil; count: number }[] = [
    { key: 'in-progress', label: 'In Progress', icon: Pencil, count: sectionCounts.inProgress },
    { key: 'archive', label: 'Archive', icon: Archive, count: sectionCounts.archive },
  ];

  return (
    <aside className="w-56 shrink-0 h-full flex flex-col border-r border-ink-700 light-theme:border-slate-200 bg-ink-900 light-theme:bg-white">
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-ink-700 light-theme:border-slate-200 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center shadow-md shadow-brand-900/50">
          <Code2 className="w-4.5 h-4.5 text-white" />
        </div>
        <div>
          <div className="text-sm font-bold tracking-tight text-slate-100 light-theme:text-slate-900 leading-tight">CodeVault</div>
          <div className="text-[10px] text-slate-500 leading-tight">snippet vault</div>
        </div>
      </div>

      <nav className="p-2.5 space-y-0.5">
        {sections.map((s) => (
          <NavBtn
            key={s.key}
            icon={<s.icon className="w-4 h-4" />}
            label={s.label}
            count={s.count}
            active={section === s.key}
            onClick={() => {
              onSection(s.key);
              onCategory('all');
            }}
          />
        ))}
      </nav>

      <div className="flex items-center justify-between px-4 pt-3 pb-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Categories</span>
        <button
          onClick={() => onManageCategory('new')}
          className="text-slate-500 hover:text-brand-400 transition"
          title="New category"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 pb-2 space-y-0.5">
        <CatBtn
          active={section !== 'trash' && activeCategory === 'all'}
          icon={<Grid3X3 className="w-3.5 h-3.5" />}
          label="All snippets"
          onClick={() => {
            onSection(section === 'trash' ? 'archive' : section);
            onCategory('all');
          }}
        />
        {categories.map((c) => (
          <div key={c.id} className="group/cat relative">
            <CatBtn
              active={section !== 'trash' && activeCategory === c.id}
              icon={<span className="text-sm leading-none">{c.icon}</span>}
              label={c.name}
              count={counts[c.id] ?? 0}
              onClick={() => {
                onSection(section === 'trash' ? 'archive' : section);
                onCategory(c.id);
              }}
            />
            {c.id !== UNCATEGORIZED_ID && (
              <div className="absolute right-1 top-1/2 -translate-y-1/2 hidden group-hover/cat:flex items-center gap-0.5 bg-ink-800 light-theme:bg-slate-100 rounded p-0.5 border border-ink-600 light-theme:border-slate-300">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onManageCategory(c);
                  }}
                  className="p-0.5 text-slate-400 hover:text-brand-400"
                  title="Rename"
                >
                  <Pencil className="w-3 h-3" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteCategory(c);
                  }}
                  className="p-0.5 text-slate-400 hover:text-danger-400"
                  title="Delete (snippets move to Uncategorized)"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-2.5 border-t border-ink-700 light-theme:border-slate-200 space-y-0.5">
        <NavBtn
          icon={<Trash2 className="w-4 h-4" />}
          label="Trash"
          count={sectionCounts.trash}
          active={section === 'trash'}
          onClick={() => {
            onSection('trash');
            onCategory('all');
          }}
        />
        <NavBtn icon={<Settings2 className="w-4 h-4" />} label="Backup & Restore" onClick={onOpenBackup} />
        <button
          onClick={onToggleTheme}
          className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-ink-700 light-theme:hover:bg-slate-100 transition"
        >
          {theme === 'dark' ? '🌙' : '☀️'}
          <span>{theme === 'dark' ? 'Dark mode' : 'Light mode'}</span>
        </button>
      </div>
    </aside>
  );
}

function NavBtn({
  icon,
  label,
  count,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  count?: number;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-sm transition
        ${active ? 'bg-brand-600/15 text-brand-300 font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-ink-700/60 light-theme:hover:bg-slate-100'}`}
    >
      {icon}
      <span className="flex-1 text-left">{label}</span>
      {count !== undefined && count > 0 && (
        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${active ? 'bg-brand-500/25 text-brand-200' : 'bg-ink-700 text-slate-400 light-theme:bg-slate-200'}`}>
          {count}
        </span>
      )}
    </button>
  );
}

function CatBtn({
  active,
  icon,
  label,
  count,
  onClick,
}: {
  active?: boolean;
  icon: React.ReactNode;
  label: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[13px] transition pr-12
        ${active ? 'bg-ink-700 light-theme:bg-slate-100 text-slate-100 light-theme:text-slate-900 font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-ink-700/60 light-theme:hover:bg-slate-100'}`}
    >
      {icon}
      <span className="flex-1 text-left truncate">{label}</span>
      {count !== undefined && count > 0 && (
        <span className="text-[10px] font-mono text-slate-500">{count}</span>
      )}
    </button>
  );
}

/* ---------------- Category modal ---------------- */

export interface CategoryModalState {
  cat: Category | null; // null = new
}

export function CategoryModal({
  editing,
  open,
  onClose,
  onSave,
}: {
  editing: Category | null;
  open: boolean;
  onClose: () => void;
  onSave: (name: string, icon: string, color: string) => void;
}) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('📁');
  const [color, setColor] = useState(CATEGORY_COLORS[0]);

  useEffect(() => {
    if (open) {
      setName(editing?.name ?? '');
      setIcon(editing?.icon ?? '📁');
      setColor(editing?.color ?? CATEGORY_COLORS[Math.floor(Math.random() * CATEGORY_COLORS.length)]);
    }
  }, [open, editing]);

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Rename Category' : 'New Category'}>
      <div className="space-y-4">
        <div className="flex gap-2">
          <input
            value={icon}
            onChange={(e) => setIcon(e.target.value.slice(0, 2))}
            className="input-base !w-14 text-center text-lg"
            aria-label="Icon"
          />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Category name"
            className="input-base flex-1"
            autoFocus
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Color</label>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-7 h-7 rounded-full transition ${color === c ? 'ring-2 ring-offset-2 ring-offset-ink-850 ring-white scale-110' : 'hover:scale-105'}`}
                style={{ backgroundColor: c }}
                aria-label={`color ${c}`}
              />
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button
            onClick={() => name.trim() && onSave(name.trim(), icon || '📁', color)}
            className="btn-primary"
          >
            {editing ? 'Save' : 'Create'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

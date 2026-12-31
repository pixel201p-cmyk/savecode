import React from 'react';
import {
  Archive,
  CodeXml,
  Grid3x3,
  Pencil,
  Plus,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';
import { UNCATEGORIZED_ID } from '../db/seedData';

function NavButton({ icon, label, count, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-sm transition ${
        active
          ? 'bg-brand-600/15 text-brand-300 light-theme:bg-brand-500/10 light-theme:text-brand-700 font-medium'
          : 'text-slate-400 light-theme:text-slate-700 hover:text-slate-200 hover:bg-ink-700/60 light-theme:hover:bg-slate-100 light-theme:hover:text-slate-900'
      }`}
    >
      {icon}
      <span className="flex-1 text-left">{label}</span>
      {count !== undefined && count > 0 && (
        <span
          className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
            active
              ? 'bg-brand-500/25 text-brand-200 light-theme:bg-brand-100 light-theme:text-brand-800'
              : 'bg-ink-700 text-slate-400 light-theme:bg-slate-200 light-theme:text-slate-700'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

function CategoryButton({ active, icon, label, count, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[13px] transition pr-12 ${
        active
          ? 'bg-ink-700 light-theme:bg-slate-100 text-slate-100 light-theme:text-slate-900 font-medium'
          : 'text-slate-400 light-theme:text-slate-700 hover:text-slate-200 hover:bg-ink-700/60 light-theme:hover:bg-slate-100 light-theme:hover:text-slate-900'
      }`}
    >
      {icon}
      <span className="flex-1 text-left truncate">{label}</span>
      {count !== undefined && count > 0 && (
        <span className="text-[10px] font-mono text-slate-500 light-theme:text-slate-600">{count}</span>
      )}
    </button>
  );
}

export default function Sidebar({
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
}) {
  const mainNav = [
    { key: 'in-progress', label: 'Đang làm', icon: Pencil, count: sectionCounts.inProgress },
    { key: 'archive', label: 'Lưu trữ', icon: Archive, count: sectionCounts.archive },
  ];

  return (
    <aside className="w-56 shrink-0 h-full flex flex-col border-r border-ink-700 light-theme:border-slate-200 bg-ink-900 light-theme:bg-white">
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-ink-700 light-theme:border-slate-200 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center shadow-md shadow-brand-900/50">
          <CodeXml className="w-4 h-4 text-white" />
        </div>
        <div>
          <div className="text-sm font-bold tracking-tight text-slate-100 light-theme:text-slate-900 leading-tight">
            CodeVault
          </div>
          <div className="text-[10px] text-slate-500 light-theme:text-slate-600 leading-tight">kho đoạn mã</div>
        </div>
      </div>

      <nav className="p-2.5 space-y-0.5">
        {mainNav.map((item) => (
          <NavButton
            key={item.key}
            icon={<item.icon className="w-4 h-4" />}
            label={item.label}
            count={item.count}
            active={section === item.key}
            onClick={() => {
              onSection(item.key);
              onCategory('all');
            }}
          />
        ))}
      </nav>

      <div className="flex items-center justify-between px-4 pt-3 pb-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 light-theme:text-slate-600">
          Danh mục
        </span>
        <button
          type="button"
          onClick={() => onManageCategory('new')}
          className="text-slate-500 light-theme:text-slate-600 hover:text-brand-400 transition"
          title="Tạo danh mục mới"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 pb-2 space-y-0.5">
        <CategoryButton
          active={section !== 'trash' && activeCategory === 'all'}
          icon={<Grid3x3 className="w-3.5 h-3.5" />}
          label="Tất cả đoạn mã"
          onClick={() => {
            onSection(section === 'trash' ? 'archive' : section);
            onCategory('all');
          }}
        />
        {categories.map((cat) => (
          <div key={cat.id} className="group/cat relative">
            <CategoryButton
              active={section !== 'trash' && activeCategory === cat.id}
              icon={<span className="text-sm leading-none">{cat.icon}</span>}
              label={cat.name}
              count={counts[cat.id] ?? 0}
              onClick={() => {
                onSection(section === 'trash' ? 'archive' : section);
                onCategory(cat.id);
              }}
            />
            {cat.id !== UNCATEGORIZED_ID && (
              <div className="absolute right-1 top-1/2 -translate-y-1/2 hidden group-hover/cat:flex items-center gap-0.5 bg-ink-800 light-theme:bg-slate-100 rounded p-0.5 border border-ink-600 light-theme:border-slate-300">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onManageCategory(cat);
                  }}
                  className="p-0.5 text-slate-400 light-theme:text-slate-600 hover:text-brand-400"
                  title="Đổi tên"
                >
                  <Pencil className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteCategory(cat);
                  }}
                  className="p-0.5 text-slate-400 light-theme:text-slate-600 hover:text-danger-400"
                  title="Xóa (đoạn mã sẽ chuyển về Chưa phân loại)"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-2.5 border-t border-ink-700 light-theme:border-slate-200 space-y-0.5">
        <NavButton
          icon={<Trash2 className="w-4 h-4" />}
          label="Thùng rác"
          count={sectionCounts.trash}
          active={section === 'trash'}
          onClick={() => {
            onSection('trash');
            onCategory('all');
          }}
        />
        <NavButton
          icon={<Settings2 className="w-4 h-4" />}
          label="Sao lưu & Khôi phục"
          onClick={onOpenBackup}
        />
      </div>
    </aside>
  );
}

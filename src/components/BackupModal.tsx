import { useRef, useState } from 'react';
import { Download, FileJson, Upload } from 'lucide-react';
import type { Category, Snippet } from '@/types';
import { exportJson, parseBackup } from '@/services/export';
import { db } from '@/services/db';
import { Modal } from '@/components/ui/Dropdown';

interface Props {
  open: boolean;
  onClose: () => void;
  snippets: Snippet[];
  categories: Category[];
  toast: (msg: string, kind?: 'success' | 'error' | 'info') => void;
}

export function BackupModal({ open, onClose, snippets, categories, toast }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<ReturnType<typeof parseBackup> | null>(null);

  const doExport = () => {
    exportJson(snippets, categories);
    toast(`Exported ${snippets.length} snippets and ${categories.length} categories`);
  };

  const onFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = parseBackup(String(reader.result));
        setPending(parsed);
      } catch (e) {
        toast(e instanceof Error ? e.message : 'Import failed', 'error');
      }
    };
    reader.readAsText(file);
  };

  const doImport = async (mode: 'merge' | 'overwrite') => {
    if (!pending) return;
    try {
      if (mode === 'overwrite') {
        await db.transaction('rw', db.snippets, db.categories, async () => {
          await db.snippets.clear();
          await db.categories.clear();
          await db.snippets.bulkPut(pending.snippets);
          await db.categories.bulkPut(pending.categories);
        });
        toast(`Overwritten with ${pending.snippets.length} snippets`);
      } else {
        // Merge: skip existing ids, offset category ids only on conflict is skipped for simplicity
        const existingSnips = new Set((await db.snippets.toArray()).map((s) => s.id));
        const existingCats = new Set((await db.categories.toArray()).map((c) => c.id));
        const newSnips = pending.snippets.filter((s) => !existingSnips.has(s.id));
        const newCats = pending.categories.filter((c) => !existingCats.has(c.id));
        await db.transaction('rw', db.snippets, db.categories, async () => {
          await db.snippets.bulkPut(newSnips);
          await db.categories.bulkPut(newCats);
        });
        toast(`Merged ${newSnips.length} new snippets, ${newCats.length} new categories`);
      }
      setPending(null);
      onClose();
    } catch {
      toast('Import failed while writing to the database', 'error');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Backup & Restore">
      {pending ? (
        <div className="space-y-4">
          <div className="card-surface p-3 text-sm space-y-1">
            <p className="text-slate-200 light-theme:text-slate-800 font-medium">Backup loaded</p>
            <p className="text-slate-400 text-xs">
              {pending.snippets.length} snippets · {pending.categories.length} categories · exported{' '}
              {new Date(pending.exportedAt).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Choose import mode</p>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => doImport('merge')} className="btn-secondary !py-2.5 flex-col !gap-1">
                <span className="font-semibold text-brand-300">Merge</span>
                <span className="text-[10px] text-slate-500 font-normal">Keep existing, add new</span>
              </button>
              <button onClick={() => doImport('overwrite')} className="btn-secondary !py-2.5 flex-col !gap-1">
                <span className="font-semibold text-danger-400">Overwrite all</span>
                <span className="text-[10px] text-slate-500 font-normal">Replace everything</span>
              </button>
            </div>
          </div>
          <button onClick={() => setPending(null)} className="btn-ghost text-xs">Pick a different file</button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="card-surface p-4 flex items-start gap-3">
            <FileJson className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-slate-200 light-theme:text-slate-800">Export JSON</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Downloads all snippets (In Progress, Archive, Trash) plus categories as one backup file.
              </p>
              <button onClick={doExport} className="btn-primary !py-1.5 !px-3 text-xs mt-2.5">
                <Download className="w-3.5 h-3.5" /> Export backup
              </button>
            </div>
          </div>
          <div className="card-surface p-4 flex items-start gap-3">
            <Upload className="w-5 h-5 text-accent-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-slate-200 light-theme:text-slate-800">Import JSON</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Load a previous backup. You'll choose to merge or overwrite before anything is written.
              </p>
              <button onClick={() => fileRef.current?.click()} className="btn-secondary !py-1.5 !px-3 text-xs mt-2.5">
                <Upload className="w-3.5 h-3.5" /> Choose backup file
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
              />
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

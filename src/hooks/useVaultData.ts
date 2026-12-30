import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/services/db';

export function useCategories() {
  const categories = useLiveQuery(() => db.categories.toArray(), [], undefined);
  return categories ?? [];
}

export function categoryById(categories: Awaited<ReturnType<typeof useCategories>>, id: string | null) {
  if (!id) return null;
  return categories.find((c) => c.id === id) ?? null;
}

export function useCategoryCounts() {
  const snippets = useLiveQuery(() => db.snippets.where('status').notEqual('trashed').toArray(), [], undefined);
  const categories = useCategories();
  const counts: Record<string, number> = {};
  for (const s of snippets ?? []) {
    if (s.categoryId) counts[s.categoryId] = (counts[s.categoryId] ?? 0) + 1;
  }
  return { counts, categories };
}

export function useAllTags(): string[] {
  const snippets = useLiveQuery(() => db.snippets.where('status').notEqual('trashed').toArray(), [], undefined);
  const set = new Set<string>();
  for (const s of snippets ?? []) s.tags.forEach((t) => set.add(t));
  return [...set].sort();
}

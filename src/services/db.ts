import Dexie, { type Table } from 'dexie';
import type { AppSettings, Category, Snippet } from '@/types';
import { DEFAULT_CATEGORIES, SEED_SNIPPETS } from '@/constants/defaults';

class CodeVaultDB extends Dexie {
  snippets!: Table<Snippet, string>;
  categories!: Table<Category, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super('codevault');
    this.version(1).stores({
      snippets: 'id, status, categoryId, updatedAt, isPinned, *tags',
      categories: 'id, name',
      settings: 'key',
    });
  }
}

export const db = new CodeVaultDB();

export async function initDatabase(): Promise<void> {
  const settings = await db.settings.get('settings');
  if (!settings) {
    await db.settings.put({ key: 'settings', theme: 'dark' });
  }
  const catCount = await db.categories.count();
  if (catCount === 0) {
    await db.categories.bulkPut(DEFAULT_CATEGORIES);
  }
  const snippetCount = await db.snippets.count();
  if (snippetCount === 0) {
    await db.snippets.bulkPut(SEED_SNIPPETS);
  } else {
    const posterSeed = SEED_SNIPPETS.find((snippet) => snippet.id === 'seed-ui-card');
    if (posterSeed) {
      const existingPoster = await db.snippets.get(posterSeed.id);
      if (!existingPoster) {
        await db.snippets.put(posterSeed);
      } else if (!existingPoster.previewImageUrl) {
        await db.snippets.update(existingPoster.id, {
          previewMode: 'image',
          previewImageUrl: posterSeed.previewImageUrl,
        });
      }
    }
  }
}

export async function getTheme(): Promise<'dark' | 'light'> {
  const settings = await db.settings.get('settings');
  return settings?.theme ?? 'dark';
}

export async function setTheme(theme: 'dark' | 'light'): Promise<void> {
  await db.settings.put({ key: 'settings', theme });
}

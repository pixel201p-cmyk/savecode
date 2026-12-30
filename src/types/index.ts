export type SnippetStatus = 'editing' | 'archived' | 'trashed';

export type PreviewMode = 'custom' | 'source' | 'image';

export type SortOption =
  | 'newest'
  | 'oldest'
  | 'recently-updated'
  | 'name-asc'
  | 'name-desc'
  | 'pinned-first';

export type FileTab = 'html' | 'css' | 'js';

export interface Category {
  id: string;
  name: string;
  icon: string; // emoji
  color: string; // hex
  createdAt: number;
}

export interface Snippet {
  id: string;
  title: string;
  description: string;
  status: SnippetStatus;
  categoryId: string | null;
  tags: string[];
  sourceUrl: string;
  version: string;
  html: string;
  css: string;
  js: string;
  previewMode: PreviewMode;
  previewCustomHtml: string;
  previewCustomCss: string;
  previewCustomJs: string;
  previewImageUrl: string;
  isPinned: boolean;
  createdAt: number;
  updatedAt: number;
  trashedAt?: number | null;
}

export interface AppSettings {
  key: 'settings';
  theme: 'dark' | 'light';
}

export type NewSnippet = Omit<Snippet, 'id' | 'createdAt' | 'updatedAt'>;

export const FILE_TYPE_BADGES: Record<FileTab, string> = {
  html: 'HTML',
  css: 'HTML+CSS',
  js: 'HTML+CSS+JS',
};

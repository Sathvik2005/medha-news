export type ThemeMode = 'system' | 'light' | 'dark';
export type SavedShelf = 'bookmarks' | 'readLater';

export interface Article {
  id: string;
  title: string;
  description: string;
  url: string;
  image?: string;
  publishedAt: string;
  source: string;
  category: string;
  dataSource?: 'newsapi' | 'gnews' | 'mock';
  feedState?: 'live' | 'cached' | 'mock';
  freshnessMinutes?: number;
  reliability?: 'high' | 'medium' | 'fallback';
}

export interface SavedArticle extends Article {
  shelf: SavedShelf;
  tags: string[];
  savedAt: string;
}

export interface LibraryPreferences {
  defaultCategory: string;
  defaultLocation: string;
  defaultSource: 'newsapi' | 'gnews';
  favoriteCategories: string[];
}

export interface MedhaLibraryState {
  bookmarks: SavedArticle[];
  readLater: SavedArticle[];
  preferences: LibraryPreferences;
  themeMode: ThemeMode;
}

const STORAGE_KEY = 'medha-library-v1';

export function createDefaultLibraryState(): MedhaLibraryState {
  return {
    bookmarks: [],
    readLater: [],
    preferences: {
      defaultCategory: 'ai',
      defaultLocation: 'global',
      defaultSource: 'newsapi',
      favoriteCategories: ['ai', 'llm', 'science'],
    },
    themeMode: 'system',
  };
}

export function normalizeTags(tags: string[] | string): string[] {
  const items = Array.isArray(tags)
    ? tags
    : tags.split(',');

  return items
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean)
    .filter((tag, index, list) => list.indexOf(tag) === index)
    .slice(0, 8);
}

export function createSavedArticle(article: Article, shelf: SavedShelf, tags: string[] = []): SavedArticle {
  return {
    ...article,
    shelf,
    tags: normalizeTags(tags),
    savedAt: new Date().toISOString(),
  };
}

function normalizeShelfItems(items: unknown, shelf: SavedShelf): SavedArticle[] {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .filter((item): item is SavedArticle => Boolean(item) && typeof item === 'object' && 'id' in item)
    .map((item) => ({
      ...item,
      shelf,
      tags: normalizeTags(Array.isArray(item.tags) ? item.tags : []),
      savedAt: typeof item.savedAt === 'string' ? item.savedAt : new Date().toISOString(),
    }))
    .sort((left, right) => new Date(right.savedAt).getTime() - new Date(left.savedAt).getTime());
}

export function normalizeLibraryState(input: unknown): MedhaLibraryState {
  const defaults = createDefaultLibraryState();

  if (!input || typeof input !== 'object') {
    return defaults;
  }

  const candidate = input as Partial<MedhaLibraryState> & Record<string, unknown>;
  const preferences = candidate.preferences && typeof candidate.preferences === 'object'
    ? candidate.preferences as Partial<LibraryPreferences>
    : {};

  return {
    bookmarks: normalizeShelfItems(candidate.bookmarks, 'bookmarks'),
    readLater: normalizeShelfItems(candidate.readLater, 'readLater'),
    preferences: {
      defaultCategory: typeof preferences.defaultCategory === 'string' ? preferences.defaultCategory : defaults.preferences.defaultCategory,
      defaultLocation: typeof preferences.defaultLocation === 'string' ? preferences.defaultLocation : defaults.preferences.defaultLocation,
      defaultSource: preferences.defaultSource === 'gnews' ? 'gnews' : 'newsapi',
      favoriteCategories: normalizeTags(Array.isArray(preferences.favoriteCategories) ? preferences.favoriteCategories : defaults.preferences.favoriteCategories),
    },
    themeMode: candidate.themeMode === 'light' || candidate.themeMode === 'dark' ? candidate.themeMode : 'system',
  };
}

export function loadLibraryState(): MedhaLibraryState {
  if (typeof window === 'undefined') {
    return createDefaultLibraryState();
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return normalizeLibraryState(stored ? JSON.parse(stored) : null);
  } catch {
    return createDefaultLibraryState();
  }
}

export function saveLibraryState(state: MedhaLibraryState) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function exportLibraryState(state: MedhaLibraryState) {
  return JSON.stringify(state, null, 2);
}

export function importLibraryState(text: string) {
  return normalizeLibraryState(JSON.parse(text));
}

function upsertShelfItem(items: SavedArticle[], item: SavedArticle) {
  const withoutExisting = items.filter((saved) => saved.id !== item.id);
  return [item, ...withoutExisting].sort((left, right) => new Date(right.savedAt).getTime() - new Date(left.savedAt).getTime());
}

function removeShelfItem(items: SavedArticle[], id: string) {
  return items.filter((saved) => saved.id !== id);
}

function updateShelfItemTags(items: SavedArticle[], id: string, tags: string[]) {
  return items.map((saved) => saved.id === id ? { ...saved, tags: normalizeTags(tags) } : saved);
}

export function upsertSavedArticle(state: MedhaLibraryState, article: Article, shelf: SavedShelf, tags: string[] = []) {
  const savedArticle = createSavedArticle(article, shelf, tags);

  if (shelf === 'bookmarks') {
    return {
      ...state,
      bookmarks: upsertShelfItem(state.bookmarks, savedArticle),
    };
  }

  return {
    ...state,
    readLater: upsertShelfItem(state.readLater, savedArticle),
  };
}

export function removeSavedArticle(state: MedhaLibraryState, shelf: SavedShelf, id: string) {
  return {
    ...state,
    [shelf]: removeShelfItem(state[shelf], id),
  };
}

export function updateSavedArticleTags(state: MedhaLibraryState, shelf: SavedShelf, id: string, tags: string[]) {
  return {
    ...state,
    [shelf]: updateShelfItemTags(state[shelf], id, tags),
  };
}

export function moveSavedArticle(state: MedhaLibraryState, articleId: string, fromShelf: SavedShelf, toShelf: SavedShelf) {
  const found = state[fromShelf].find((saved) => saved.id === articleId);

  if (!found) {
    return state;
  }

  const moved = {
    ...found,
    shelf: toShelf,
    savedAt: new Date().toISOString(),
  };

  if (toShelf === 'bookmarks') {
    return {
      ...state,
      [fromShelf]: removeShelfItem(state[fromShelf], articleId),
      bookmarks: upsertShelfItem(state.bookmarks, moved),
    };
  }

  return {
    ...state,
    [fromShelf]: removeShelfItem(state[fromShelf], articleId),
    readLater: upsertShelfItem(state.readLater, moved),
  };
}

export function updateLibraryPreferences(state: MedhaLibraryState, preferences: Partial<LibraryPreferences>) {
  return {
    ...state,
    preferences: {
      ...state.preferences,
      ...preferences,
      favoriteCategories: preferences.favoriteCategories
        ? normalizeTags(preferences.favoriteCategories)
        : state.preferences.favoriteCategories,
    },
  };
}

export function updateThemeMode(state: MedhaLibraryState, themeMode: ThemeMode) {
  return {
    ...state,
    themeMode,
  };
}

'use client';

import { Dispatch, SetStateAction, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Clock3,
  Download,
  LibraryBig,
  ListFilter,
  MoveRight,
  Monitor,
  RefreshCcw,
  Save,
  Settings2,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import PushControls from '@/components/PushControls';
import {
  MedhaLibraryState,
  SavedArticle,
  SavedShelf,
  ThemeMode,
  importLibraryState,
  moveSavedArticle,
  removeSavedArticle,
  saveLibraryState,
  updateLibraryPreferences,
  updateSavedArticleTags,
  updateThemeMode,
  exportLibraryState,
  normalizeTags,
} from '@/lib/medha-library';

interface LibraryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  library: MedhaLibraryState;
  setLibrary: Dispatch<SetStateAction<MedhaLibraryState>>;
  currentCategory: string;
  currentLocation: string;
  currentSource: 'newsapi' | 'gnews';
}

type PanelTab = 'bookmarks' | 'readLater' | 'preferences' | 'sync';

function SavedRow({
  item,
  shelf,
  onRemove,
  onMove,
  onUpdateTags,
}: {
  item: SavedArticle;
  shelf: SavedShelf;
  onRemove: () => void;
  onMove: () => void;
  onUpdateTags: (tags: string[]) => void;
}) {
  const [tagDraft, setTagDraft] = useState(item.tags.join(', '));

  useEffect(() => {
    setTagDraft(item.tags.join(', '));
  }, [item.tags, item.id]);

  return (
    <div className="rounded-2xl border border-border-default bg-secondary p-4 shadow-card space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.24em] text-text-muted font-semibold mb-1">
            {shelf === 'bookmarks' ? 'Bookmark' : 'Read later'}
          </p>
          <h4 className="text-sm font-semibold text-text-primary line-clamp-2">
            {item.title}
          </h4>
          <p className="text-xs text-text-muted mt-1">
            {item.source} · {new Date(item.savedAt).toLocaleString()}
          </p>
        </div>
        <button
          onClick={onRemove}
          className="p-2 rounded-xl hover:bg-surface text-text-muted hover:text-danger transition-colors"
          aria-label="Remove saved article"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {item.tags.length > 0 ? item.tags.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-accent-light px-2.5 py-1 text-[11px] font-semibold text-accent">
            <Tag className="w-3 h-3" />
            {tag}
          </span>
        )) : (
          <span className="text-xs text-text-muted">No tags yet</span>
        )}
      </div>

      <div className="space-y-2">
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          Tags
        </label>
        <input
          value={tagDraft}
          onChange={(event) => setTagDraft(event.target.value)}
          className="anthropic-input py-2.5 text-sm"
          placeholder="ai, markets, policy"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onUpdateTags(normalizeTags(tagDraft))}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent-hover transition-colors"
        >
          <Save className="w-4 h-4" />
          Save tags
        </button>
        <button
          onClick={onMove}
          className="inline-flex items-center gap-2 rounded-xl border border-border-default px-3 py-2 text-sm font-medium text-text-secondary hover:bg-surface transition-colors"
        >
          <MoveRight className="w-4 h-4" />
          Move
        </button>
      </div>
    </div>
  );
}

export default function LibraryPanel({
  isOpen,
  onClose,
  library,
  setLibrary,
  currentCategory,
  currentLocation,
  currentSource,
}: LibraryPanelProps) {
  const [activeTab, setActiveTab] = useState<PanelTab>('bookmarks');
  const [exportText, setExportText] = useState('');
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setExportText(exportLibraryState(library));
    setImportError('');
  }, [isOpen, library]);

  const bookmarks = useMemo(() => library.bookmarks, [library.bookmarks]);
  const readLater = useMemo(() => library.readLater, [library.readLater]);

  const updateState = (updater: (state: MedhaLibraryState) => MedhaLibraryState) => {
    setLibrary((previous) => {
      const next = updater(previous);
      saveLibraryState(next);
      return next;
    });
  };

  const handleImport = () => {
    try {
      const imported = importLibraryState(importText);
      setLibrary(imported);
      saveLibraryState(imported);
      setImportError('');
      setExportText(exportLibraryState(imported));
    } catch {
      setImportError('Could not parse the imported JSON.');
    }
  };

  if (!isOpen) {
    return null;
  }

  const activeItems = activeTab === 'bookmarks' ? bookmarks : readLater;
  const activeShelf: SavedShelf = activeTab === 'bookmarks' ? 'bookmarks' : 'readLater';

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 280, damping: 30 }}
        className="fixed inset-y-0 right-0 z-[70] w-full max-w-2xl border-l border-border-default bg-primary shadow-2xl overflow-y-auto"
      >
        <div className="sticky top-0 z-10 border-b border-border-default bg-primary/95 backdrop-blur-xl">
          <div className="flex items-center justify-between px-6 py-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.26em] text-text-muted font-semibold mb-1">
                Medha Library
              </p>
              <h3 className="text-xl font-display text-text-primary">
                Saved stories, preferences, and sync tools
              </h3>
            </div>
            <button
              onClick={onClose}
              className="rounded-xl bg-surface p-2.5 text-text-secondary hover:bg-border-default transition-colors"
              aria-label="Close library"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-6 pb-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => setActiveTab('bookmarks')}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${activeTab === 'bookmarks' ? 'bg-accent text-white' : 'bg-surface text-text-secondary hover:bg-border-default'}`}
              >
                <Bookmark className="w-4 h-4" />
                Bookmarks
              </button>
              <button
                onClick={() => setActiveTab('readLater')}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${activeTab === 'readLater' ? 'bg-accent text-white' : 'bg-surface text-text-secondary hover:bg-border-default'}`}
              >
                <Clock3 className="w-4 h-4" />
                Read later
              </button>
              <button
                onClick={() => setActiveTab('preferences')}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${activeTab === 'preferences' ? 'bg-accent text-white' : 'bg-surface text-text-secondary hover:bg-border-default'}`}
              >
                <Settings2 className="w-4 h-4" />
                Preferences
              </button>
              <button
                onClick={() => setActiveTab('sync')}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${activeTab === 'sync' ? 'bg-accent text-white' : 'bg-surface text-text-secondary hover:bg-border-default'}`}
              >
                <Upload className="w-4 h-4" />
                Import/export
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-border-default bg-secondary p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-text-muted font-semibold">Bookmarked</p>
              <p className="mt-2 text-2xl font-display text-text-primary">{bookmarks.length}</p>
            </div>
            <div className="rounded-2xl border border-border-default bg-secondary p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-text-muted font-semibold">Read later</p>
              <p className="mt-2 text-2xl font-display text-text-primary">{readLater.length}</p>
            </div>
            <div className="rounded-2xl border border-border-default bg-secondary p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-text-muted font-semibold">Theme</p>
              <p className="mt-2 text-2xl font-display text-text-primary capitalize">{library.themeMode}</p>
            </div>
          </div>

          {activeTab === 'bookmarks' || activeTab === 'readLater' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <LibraryBig className="w-4 h-4 text-accent" />
                  <span>
                    {activeTab === 'bookmarks' ? 'Saved bookmarks' : 'Read later queue'}
                  </span>
                </div>
                <button
                  onClick={() => updateState((state) => ({
                    ...state,
                    [activeShelf]: [],
                  }))}
                  className="inline-flex items-center gap-2 rounded-xl border border-border-default px-3 py-2 text-sm font-medium text-text-secondary hover:bg-surface transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear list
                </button>
              </div>

              {activeItems.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-border-default bg-secondary p-10 text-center">
                  <Sparkles className="mx-auto mb-3 w-6 h-6 text-accent" />
                  <h4 className="text-lg font-display text-text-primary">Nothing saved yet</h4>
                  <p className="mt-2 text-sm text-text-secondary">
                    Save stories from the feed to build a personal reading library.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeItems.map((item) => (
                    <SavedRow
                      key={item.id}
                      item={item}
                      shelf={activeShelf}
                      onRemove={() => updateState((state) => removeSavedArticle(state, activeShelf, item.id))}
                      onMove={() => updateState((state) => moveSavedArticle(state, item.id, activeShelf, activeShelf === 'bookmarks' ? 'readLater' : 'bookmarks'))}
                      onUpdateTags={(tags) => updateState((state) => updateSavedArticleTags(state, activeShelf, item.id, tags))}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {activeTab === 'preferences' ? (
            <div className="space-y-4">
              <div className="rounded-3xl border border-border-default bg-secondary p-5 space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-text-muted font-semibold">Personalized feed</p>
                  <h4 className="mt-2 text-lg font-display text-text-primary">Use your current feed as the default</h4>
                  <p className="mt-2 text-sm text-text-secondary">
                    Save the category, location, and source you are using right now.
                  </p>
                </div>

                <button
                  onClick={() => updateState((state) => updateLibraryPreferences(state, {
                    defaultCategory: currentCategory,
                    defaultLocation: currentLocation,
                    defaultSource: currentSource,
                  }))}
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover transition-colors"
                >
                  <RefreshCcw className="w-4 h-4" />
                  Save current feed as default
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-2">
                  <span className="block text-xs uppercase tracking-[0.22em] text-text-muted font-semibold">Default category</span>
                  <input
                    value={library.preferences.defaultCategory}
                    onChange={(event) => updateState((state) => updateLibraryPreferences(state, { defaultCategory: event.target.value }))}
                    className="anthropic-input py-2.5"
                  />
                </label>

                <label className="space-y-2">
                  <span className="block text-xs uppercase tracking-[0.22em] text-text-muted font-semibold">Default location</span>
                  <input
                    value={library.preferences.defaultLocation}
                    onChange={(event) => updateState((state) => updateLibraryPreferences(state, { defaultLocation: event.target.value }))}
                    className="anthropic-input py-2.5"
                  />
                </label>

                <label className="space-y-2 sm:col-span-2">
                  <span className="block text-xs uppercase tracking-[0.22em] text-text-muted font-semibold">Default source</span>
                  <select
                    value={library.preferences.defaultSource}
                    onChange={(event) => updateState((state) => updateLibraryPreferences(state, { defaultSource: event.target.value === 'gnews' ? 'gnews' : 'newsapi' }))}
                    className="anthropic-input py-2.5"
                  >
                    <option value="newsapi">NewsAPI</option>
                    <option value="gnews">GNews</option>
                  </select>
                </label>

                <label className="space-y-2 sm:col-span-2">
                  <span className="block text-xs uppercase tracking-[0.22em] text-text-muted font-semibold">Favorite categories</span>
                  <input
                    value={library.preferences.favoriteCategories.join(', ')}
                    onChange={(event) => updateState((state) => updateLibraryPreferences(state, { favoriteCategories: normalizeTags(event.target.value) }))}
                    className="anthropic-input py-2.5"
                    placeholder="ai, science, business"
                  />
                </label>
              </div>

              <div className="rounded-3xl border border-dashed border-border-default bg-secondary p-5 text-sm text-text-secondary">
                <ListFilter className="mb-2 w-4 h-4 text-accent" />
                These preferences are saved locally and will be applied next time you open the app.
              </div>
            </div>
          ) : null}

          {activeTab === 'sync' ? (
            <div className="space-y-4">
              <div className="rounded-3xl border border-border-default bg-secondary p-5 space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-text-muted font-semibold">Export</p>
                  <h4 className="mt-2 text-lg font-display text-text-primary">Download your saved library</h4>
                </div>
                <textarea
                  value={exportText}
                  readOnly
                  className="min-h-44 w-full rounded-2xl border border-border-default bg-primary p-4 font-mono text-xs text-text-secondary outline-none"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => navigator.clipboard.writeText(exportText)}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Copy JSON
                  </button>
                </div>
              </div>

              <div className="rounded-3xl border border-border-default bg-secondary p-5 space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-text-muted font-semibold">Import</p>
                  <h4 className="mt-2 text-lg font-display text-text-primary">Restore a saved library JSON</h4>
                </div>
                <textarea
                  value={importText}
                  onChange={(event) => setImportText(event.target.value)}
                  className="min-h-44 w-full rounded-2xl border border-border-default bg-primary p-4 font-mono text-xs text-text-secondary outline-none"
                  placeholder="Paste exported JSON here"
                />
                {importError ? (
                  <p className="text-sm font-medium text-danger">{importError}</p>
                ) : null}
                <button
                  onClick={handleImport}
                  className="inline-flex items-center gap-2 rounded-xl border border-border-default px-4 py-2.5 text-sm font-medium text-text-secondary hover:bg-surface transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Import JSON
                </button>
              
              <div className="rounded-3xl border border-border-default bg-secondary p-5 space-y-4">
                <p className="text-xs uppercase tracking-[0.22em] text-text-muted font-semibold">Push Notifications</p>
                <p className="mt-1 text-sm text-text-secondary">Enable web push to receive updates for saved topics.</p>
                <PushControls />
              </div>
              </div>
            </div>
          ) : null}
        </div>
      </motion.aside>
    </>
  );
}

"use client";

import { useState, useRef } from 'react';
import { useBookmarksContext, BookmarkItem } from '@/context/bookmarks';
import { X, Download, Upload, Trash2 } from 'lucide-react';

export default function BookmarksPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { bookmarks, removeBookmark, toggleReadLater, importBookmarks, clearAll } = useBookmarksContext();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  if (!open) return null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(bookmarks, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medha-bookmarks.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => fileRef.current?.click();

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const txt = await f.text();
      const parsed = JSON.parse(txt);
      if (Array.isArray(parsed)) {
        importBookmarks(parsed as BookmarkItem[]);
        setImportError(null);
      } else {
        setImportError('File does not contain a bookmarks array');
      }
    } catch (err: any) {
      setImportError(err?.message || 'Failed to import');
    }
  };

  return (
    <div className="fixed inset-0 z-60">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-primary border-l border-border-default shadow-2xl p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">Bookmarks</h3>
          <div className="flex items-center gap-2">
            <button onClick={handleExport} className="p-2 rounded-md hover:bg-surface"><Download className="w-4 h-4"/></button>
            <button onClick={handleImportClick} className="p-2 rounded-md hover:bg-surface"><Upload className="w-4 h-4"/></button>
            <button onClick={() => clearAll()} className="p-2 rounded-md hover:bg-surface"><Trash2 className="w-4 h-4"/></button>
            <button onClick={onClose} className="p-2 rounded-md hover:bg-surface"><X className="w-4 h-4"/></button>
          </div>
        </div>

        <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleFile} />
        {importError && <div className="text-xs text-danger mb-3">{importError}</div>}

        {bookmarks.length === 0 ? (
          <div className="text-sm text-text-muted">No bookmarks yet — save articles to find them here.</div>
        ) : (
          <div className="space-y-3">
            {bookmarks.map((b) => (
              <div key={b.id} className="p-3 bg-surface rounded-xl flex items-start justify-between">
                <div className="min-w-0">
                  <a href={b.url} target="_blank" rel="noreferrer" className="font-medium text-text-primary block truncate">
                    {b.title}
                  </a>
                  <div className="text-xs text-text-muted">{b.source} • {b.publishedAt ? new Date(b.publishedAt).toLocaleString() : ''}</div>
                </div>
                <div className="flex flex-col items-end ml-3 space-y-2">
                  <button onClick={() => toggleReadLater(b.id)} className="text-xs px-2 py-1 rounded bg-accent-light">{b.readLater ? 'Saved' : 'Read Later'}</button>
                  <button onClick={() => removeBookmark(b.id)} className="text-xs px-2 py-1 rounded bg-red-50 text-danger">Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

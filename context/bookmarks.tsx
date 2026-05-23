"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  source?: string;
  image?: string | null;
  publishedAt?: string;
  category?: string;
  tags?: string[];
  readLater?: boolean;
}

interface BookmarksContextValue {
  bookmarks: BookmarkItem[];
  isBookmarked: (id: string) => boolean;
  addBookmark: (item: BookmarkItem) => void;
  removeBookmark: (id: string) => void;
  toggleBookmark: (item: BookmarkItem) => void;
  toggleReadLater: (id: string) => void;
  importBookmarks: (items: BookmarkItem[]) => void;
  clearAll: () => void;
}

const STORAGE_KEY = 'medha_bookmarks_v1';

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

export function BookmarkProvider({ children }: { children: React.ReactNode }) {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setBookmarks(JSON.parse(raw));
    } catch (e) {
      console.error('Failed to load bookmarks', e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {}
  }, [bookmarks]);

  const isBookmarked = (id: string) => bookmarks.some(b => b.id === id);

  const addBookmark = (item: BookmarkItem) => {
    setBookmarks(prev => {
      if (prev.some(b => b.id === item.id)) return prev;
      return [item, ...prev];
    });
  };

  const removeBookmark = (id: string) => {
    setBookmarks(prev => prev.filter(b => b.id !== id));
  };

  const toggleBookmark = (item: BookmarkItem) => {
    if (isBookmarked(item.id)) removeBookmark(item.id);
    else addBookmark(item);
  };

  const toggleReadLater = (id: string) => {
    setBookmarks(prev => prev.map(b => b.id === id ? { ...b, readLater: !b.readLater } : b));
  };

  const importBookmarks = (items: BookmarkItem[]) => {
    setBookmarks(prev => {
      const map = new Map(prev.map(p => [p.id, p]));
      items.forEach(i => map.set(i.id, { ...map.get(i.id), ...i }));
      return Array.from(map.values());
    });
  };

  const clearAll = () => setBookmarks([]);

  return (
    <BookmarksContext.Provider value={{ bookmarks, isBookmarked, addBookmark, removeBookmark, toggleBookmark, toggleReadLater, importBookmarks, clearAll }}>
      {children}
    </BookmarksContext.Provider>
  );
}

export function useBookmarksContext() {
  const c = useContext(BookmarksContext);
  if (!c) throw new Error('useBookmarksContext must be used within BookmarkProvider');
  return c;
}

export default BookmarksContext;

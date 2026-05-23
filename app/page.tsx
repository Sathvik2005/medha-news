'use client';

import { useEffect, useRef, useState } from 'react';
import Header from '@/components/Header';
import CommandBar from '@/components/CommandBar';
import DigestPanel, { DigestResult } from '@/components/DigestPanel';
import LibraryPanel from '@/components/LibraryPanel';
import NewsCard from '@/components/NewsCard';
import WeatherWidget from '@/components/WeatherWidget';
import TrendingTopics from '@/components/TrendingTopics';
import LoadingSpinner from '@/components/LoadingSpinner';
import SidePanel from '@/components/SidePanel';
import { RefreshCw, Search, Sparkles } from 'lucide-react';
import { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Article,
  MedhaLibraryState,
  createDefaultLibraryState,
  loadLibraryState,
  saveLibraryState,
  upsertSavedArticle,
  removeSavedArticle,
  moveSavedArticle,
  updateSavedArticleTags,
  updateLibraryPreferences,
  updateThemeMode,
  SavedShelf,
} from '@/lib/medha-library';
import HilReviewer from '@/components/HilReviewer';

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [currentCategory, setCurrentCategory] = useState('ai');
  const [currentLocation, setCurrentLocation] = useState('global');
  const [currentSource, setCurrentSource] = useState<'newsapi' | 'gnews'>('newsapi');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [authorQuery, setAuthorQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [mounted, setMounted] = useState(false);
  const [feedSource, setFeedSource] = useState<'live' | 'mock'>('live');
  const [library, setLibrary] = useState<MedhaLibraryState>(createDefaultLibraryState());
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [settingsReady, setSettingsReady] = useState(false);
  const [commandBarOpen, setCommandBarOpen] = useState(false);
  const [digest, setDigest] = useState<DigestResult | null>(null);
  const [digestLoading, setDigestLoading] = useState(false);
  const [reviewerOpen, setReviewerOpen] = useState(false);
  const fetchRequestIdRef = useRef(0);
  const activeFetchControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const storedLibrary = loadLibraryState();
    setLibrary(storedLibrary);
    setCurrentCategory(storedLibrary.preferences.defaultCategory);
    setCurrentLocation(storedLibrary.preferences.defaultLocation);
    setCurrentSource(storedLibrary.preferences.defaultSource);
    setSettingsReady(true);
  }, []);

  useEffect(() => {
    return () => {
      activeFetchControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!settingsReady) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const resolvedTheme =
        library.themeMode === 'dark'
          ? 'dark'
          : library.themeMode === 'light'
            ? 'light'
            : mediaQuery.matches
              ? 'dark'
              : 'light';

      document.documentElement.dataset.theme = resolvedTheme;
    };

    applyTheme();

    if (library.themeMode !== 'system') {
      return;
    }

    mediaQuery.addEventListener('change', applyTheme);

    return () => {
      mediaQuery.removeEventListener('change', applyTheme);
    };
  }, [library.themeMode, settingsReady]);

  useEffect(() => {
    if (!settingsReady) {
      return;
    }

    saveLibraryState(library);
  }, [library, settingsReady]);

  useEffect(() => {
    if (!settingsReady) {
      return;
    }

    setSearchQuery('');
    setAuthorQuery('');
    setDateFrom('');
    setDateTo('');
    fetchNews();
  }, [currentCategory, currentLocation, currentSource, settingsReady]);

  const fetchNews = async (query = '', options?: { author?: string; dateFrom?: string; dateTo?: string }) => {
    const requestId = fetchRequestIdRef.current + 1;
    fetchRequestIdRef.current = requestId;

    activeFetchControllerRef.current?.abort();
    const controller = new AbortController();
    activeFetchControllerRef.current = controller;

    setLoading(true);
    setCurrentPage(1); // Reset to page 1 on new fetch
    try {
      const params = new URLSearchParams();
      if (query) {
        params.set('q', query);
      } else {
        params.set('category', currentCategory);
      }
      params.set('source', currentSource);
      params.set('location', currentLocation);
      if (options?.author) params.set('author', options.author);
      if (options?.dateFrom) params.set('dateFrom', options.dateFrom);
      if (options?.dateTo) params.set('dateTo', options.dateTo);

      const url = `/api/news?${params.toString()}`;
        
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`News request failed with status ${response.status}`);
      }

      const data = await response.json();
      if (requestId !== fetchRequestIdRef.current) {
        return;
      }

      if (data.success && Array.isArray(data.articles)) {
        setArticles(data.articles);
        setLastUpdated(new Date().toLocaleTimeString());
        setFeedSource(data.dataSource === 'mock' ? 'mock' : 'live');
      } else {
        setArticles([]);
        setFeedSource('live');
      }
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        return;
      }

      console.error('Error fetching news:', error);
      if (requestId === fetchRequestIdRef.current) {
        setArticles([]);
      }
    } finally {
      if (requestId === fetchRequestIdRef.current) {
        setLoading(false);
      }
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      fetchNews(searchQuery, { author: authorQuery.trim() || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined });
    }
  };

  // Debounced search
  const debounce = (fn: (...args: any[]) => void, wait = 350) => {
    let t: any = null;
    return (...args: any[]) => {
      if (t) clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  };

  const debouncedFetch = useCallback(
    debounce((q: string) => fetchNews(q, { author: authorQuery.trim() || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined }), 400),
    [authorQuery, dateFrom, dateTo, currentCategory, currentLocation, currentSource]
  );

  useEffect(() => {
    if (!settingsReady) return;
    fetchNews(searchQuery.trim(), {
      author: authorQuery.trim() || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    });
  }, [dateFrom, dateTo, authorQuery, settingsReady]);

  const handleToggleBookmark = (article: Article) => {
    setLibrary((previous) => {
      const isBookmarked = previous.bookmarks.some((saved) => saved.id === article.id);

      const next = isBookmarked
        ? removeSavedArticle(previous, 'bookmarks', article.id)
        : upsertSavedArticle(previous, article, 'bookmarks');

      saveLibraryState(next);
      return next;
    });
  };

  const handleToggleReadLater = (article: Article) => {
    setLibrary((previous) => {
      const isReadLater = previous.readLater.some((saved) => saved.id === article.id);

      const next = isReadLater
        ? removeSavedArticle(previous, 'readLater', article.id)
        : upsertSavedArticle(previous, article, 'readLater');

      saveLibraryState(next);
      return next;
    });
  };

  const cycleThemeMode = () => {
    setLibrary((previous) => {
      const nextThemeMode = previous.themeMode === 'system'
        ? 'light'
        : previous.themeMode === 'light'
          ? 'dark'
          : 'system';

      const next = updateThemeMode(previous, nextThemeMode);
      saveLibraryState(next);
      return next;
    });
  };

  const bookmarkedIds = new Set(library.bookmarks.map((saved) => saved.id));
  const readLaterIds = new Set(library.readLater.map((saved) => saved.id));

  const filteredArticles = articles.filter((article) => {
    const publishedAt = new Date(article.publishedAt).getTime();
    const startDate = dateFrom ? new Date(dateFrom).getTime() : null;
    const endDate = dateTo ? new Date(`${dateTo}T23:59:59.999`).getTime() : null;

    if (startDate && publishedAt < startDate) {
      return false;
    }

    if (endDate && publishedAt > endDate) {
      return false;
    }

    return true;
  });

  const generateDigest = useCallback(async () => {
    setDigestLoading(true);
    try {
      const response = await fetch('/api/digest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          articles: filteredArticles.slice(0, 10),
          context: {
            category: currentCategory,
            location: currentLocation,
            source: currentSource,
            query: searchQuery,
          },
        }),
      });

      const data = await response.json();
      if (data?.success && data.digest) {
        setDigest(data.digest);
      }
    } catch (error) {
      console.error('Digest generation failed', error);
    } finally {
      setDigestLoading(false);
    }
  }, [currentCategory, currentLocation, currentSource, filteredArticles, searchQuery]);

  const ITEMS_PER_PAGE = 20;
  const totalPages = Math.ceil(filteredArticles.length / ITEMS_PER_PAGE);
  const paginatedArticles = filteredArticles.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <>
      <div className="min-h-screen bg-primary">
        <Header
            currentCategory={currentCategory}
            onCategoryChange={setCurrentCategory}
            onOpenLibrary={() => setLibraryOpen(true)}
            onOpenCommandBar={() => setCommandBarOpen(true)}
            onToggleTheme={cycleThemeMode}
            onNotifyTest={async () => {
              try {
                if ('Notification' in window && Notification.permission !== 'granted') {
                  await Notification.requestPermission();
                }

                if (Notification.permission === 'granted') {
                  new Notification('Medha', { body: 'This is a test notification from Medha.' });
                }

                await fetch('/api/notify', { method: 'POST', body: JSON.stringify({ test: true }), headers: { 'Content-Type': 'application/json' } });
              } catch (err) {
                console.error('Notification test failed', err);
              }
            }}
            onOpenReviewer={() => setReviewerOpen(true)}
          />

      <main className="container mx-auto px-4 lg:px-8 py-10">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 max-w-3xl"
        >
          <h2 className="text-4xl md:text-5xl font-display text-text-primary mb-3 leading-tight">
            Discover the signal,{' '}
            <span className="gradient-text">filter the noise</span>
          </h2>
          <p className="text-text-secondary text-lg leading-relaxed">
            Your curated feed for Technology, AI, Markets, Science &amp; Global Affairs.
          </p>
        </motion.div>

        {/* Search and Controls */}
        <DigestPanel digest={digest} loading={digestLoading} onClose={() => setDigest(null)} />
        <div className="mb-8 space-y-3 animate-fade-in animate-delay-100">
          <div className="flex flex-col xl:flex-row xl:items-center gap-3">
            <form onSubmit={handleSearch} className="relative flex-1 min-w-0 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search globally..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); debouncedFetch(e.target.value); }}
                  className="anthropic-input pl-11 w-full"
                  id="search-input"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !searchQuery.trim()}
                className="anthropic-btn-primary disabled:opacity-50 disabled:cursor-not-allowed hidden sm:flex"
              >
                Search
              </button>
            </form>

            <div className="flex items-center gap-2 mt-2 sm:mt-0">
              <input
                type="text"
                value={authorQuery}
                onChange={(e) => setAuthorQuery(e.target.value)}
                placeholder="Author / source keyword"
                className="anthropic-input py-2"
              />
            </div>

            <div className="flex flex-wrap items-stretch gap-3">
              <div className="relative shrink-0 min-w-[160px]">
                <select
                  value={currentSource}
                  onChange={(e) => setCurrentSource(e.target.value as 'newsapi' | 'gnews')}
                  className="anthropic-input appearance-none pr-10 cursor-pointer h-full min-h-[44px]"
                  aria-label="Select news source"
                >
                  <option value="newsapi">NewsAPI</option>
                  <option value="gnews">GNews</option>
                </select>
              </div>

              <div className="relative shrink-0 min-w-[200px]">
                <select
                  value={currentLocation}
                  onChange={(e) => setCurrentLocation(e.target.value)}
                  className="anthropic-input appearance-none pr-10 cursor-pointer h-full min-h-[44px]"
                  aria-label="Select location"
                >
                  <option value="global">🌍 Global</option>
                  <option value="usa">🇺🇸 United States</option>
                  <option value="uk">🇬🇧 United Kingdom</option>
                  <option value="in">🇮🇳 India</option>
                  <option value="ca">🇨🇦 Canada</option>
                  <option value="au">🇦🇺 Australia</option>
                </select>
              </div>

              <button
                onClick={cycleThemeMode}
                className="anthropic-btn-secondary shrink-0"
                aria-label="Change theme"
                title={`Theme: ${library.themeMode}`}
              >
                <span className="mr-2 text-base">
                  {library.themeMode === 'dark' ? '🌙' : library.themeMode === 'light' ? '☀️' : '🖥️'}
                </span>
                {library.themeMode}
              </button>

              <button
                onClick={() => setLibraryOpen(true)}
                className="anthropic-btn-secondary shrink-0"
              >
                <span className="mr-2">📚</span>
                Library ({library.bookmarks.length + library.readLater.length})
              </button>

              <button
                onClick={generateDigest}
                disabled={digestLoading}
                className="anthropic-btn-secondary shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Sparkles className={`w-4 h-4 mr-2 ${digestLoading ? 'animate-pulse' : ''}`} />
                AI digest
              </button>

              <button
                onClick={() => fetchNews(searchQuery.trim(), { author: authorQuery.trim() || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined })}
                disabled={loading}
                className="anthropic-btn-secondary disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                id="refresh-btn"
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`}
                />
                Refresh
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
            <label className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">From date</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(event) => setDateFrom(event.target.value)}
                className="anthropic-input py-2.5"
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">To date</span>
              <input
                type="date"
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
                className="anthropic-input py-2.5"
              />
            </label>
          </div>
        </div>

        {/* Last Updated */}
        <div className="mb-8 text-xs text-text-muted animate-fade-in animate-delay-200">
          {mounted && lastUpdated
            ? feedSource === 'mock'
              ? 'Using fallback news data'
              : `Last updated: ${lastUpdated}`
            : '\u00A0'}
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-1 space-y-6 order-2 lg:order-1">
            <div className="animate-fade-in animate-delay-200">
              <WeatherWidget locationCode={currentLocation} />
            </div>
            <div className="animate-fade-in animate-delay-300">
              <TrendingTopics />
            </div>
          </aside>

          {/* News Feed */}
          <div className="lg:col-span-3 order-1 lg:order-2">
            {loading ? (
              <LoadingSpinner />
            ) : filteredArticles.length === 0 ? (
              <div className="text-center py-20 animate-fade-in">
                <div className="w-16 h-16 bg-surface rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Search className="w-7 h-7 text-text-muted" />
                </div>
                <h3 className="text-xl font-display text-text-primary mb-2">
                  No articles found
                </h3>
                <p className="text-text-secondary text-sm">
                  Try adjusting your search query or selecting a different domain.
                </p>
              </div>
            ) : (
              <>
                <div className="mb-5 text-sm font-medium text-text-muted flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span>
                    {searchQuery ? `Search results for "${searchQuery}"` : `Latest in ${currentCategory}`}
                    {currentLocation !== 'global' && ` • Region Filter Active`}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="bg-surface px-2.5 py-1 rounded-md text-xs border border-border-default shadow-sm">
                      Total: {filteredArticles.length} articles
                    </span>
                    {totalPages > 1 && (
                      <span className="bg-accent-light text-accent px-2.5 py-1 rounded-md text-xs font-semibold">
                        Page {currentPage} of {totalPages}
                      </span>
                    )}
                  </div>
                </div>
                <motion.div 
                  className="news-grid"
                  initial="hidden"
                  animate="show"
                  variants={{
                    hidden: { opacity: 0 },
                    show: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.1
                      }
                    }
                  }}
                >
                  <AnimatePresence mode="popLayout">
                    {paginatedArticles.map((article) => (
                      <NewsCard 
                        key={article.id} 
                        article={article} 
                        bookmarked={bookmarkedIds.has(article.id)}
                        readLater={readLaterIds.has(article.id)}
                        onToggleBookmark={() => handleToggleBookmark(article)}
                        onToggleReadLater={() => handleToggleReadLater(article)}
                        onClick={() => setSelectedArticle(article)}
                      />
                    ))}
                  </AnimatePresence>
                </motion.div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex flex-wrap justify-center items-center gap-2 mt-12 animate-fade-in">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 text-sm font-medium rounded-xl border border-border-default hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Prev
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-medium transition-colors ${
                          currentPage === page
                            ? 'bg-accent text-white shadow-sm'
                            : 'border border-border-default text-text-secondary hover:bg-surface'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 text-sm font-medium rounded-xl border border-border-default hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Side Panel Overlay */}
      <AnimatePresence>
        {libraryOpen && (
          <LibraryPanel
            isOpen={libraryOpen}
            onClose={() => setLibraryOpen(false)}
            library={library}
            setLibrary={setLibrary}
            currentCategory={currentCategory}
            currentLocation={currentLocation}
            currentSource={currentSource}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedArticle && (
          <SidePanel
            article={selectedArticle}
            onClose={() => setSelectedArticle(null)}
          />
        )}
      </AnimatePresence>

      <CommandBar
        isOpen={commandBarOpen}
        onOpen={() => setCommandBarOpen(true)}
        onClose={() => setCommandBarOpen(false)}
        searchQuery={searchQuery}
        authorQuery={authorQuery}
        dateFrom={dateFrom}
        dateTo={dateTo}
        currentCategory={currentCategory}
        currentLocation={currentLocation}
        currentSource={currentSource}
        onSearchQueryChange={setSearchQuery}
        onAuthorQueryChange={setAuthorQuery}
        onDateFromChange={setDateFrom}
        onDateToChange={setDateTo}
        onCategoryChange={setCurrentCategory}
        onLocationChange={setCurrentLocation}
        onSourceChange={setCurrentSource}
        onOpenLibrary={() => setLibraryOpen(true)}
        onToggleTheme={cycleThemeMode}
        onRefresh={() => fetchNews(searchQuery.trim(), { author: authorQuery.trim() || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined })}
        onGenerateDigest={generateDigest}
      />

      {/* Footer */}
      <footer className="mt-20 py-10 border-t border-border-default bg-secondary/50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-text-muted text-sm">
              Built with care for curious minds.
            </p>
            <div className="flex items-center space-x-3 text-xs text-text-muted">
              <span>NewsAPI</span>
              <span className="w-1 h-1 rounded-full bg-border-default" />
              <span>OpenWeather</span>
              <span className="w-1 h-1 rounded-full bg-border-default" />
              <span>Next.js 14</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
    </>
  );
}

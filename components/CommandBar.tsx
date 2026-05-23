"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpen, Command, RefreshCw, Sparkles, Search, Settings2 } from 'lucide-react';

type CommandBarProps = {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  searchQuery: string;
  authorQuery: string;
  dateFrom: string;
  dateTo: string;
  currentCategory: string;
  currentLocation: string;
  currentSource: 'newsapi' | 'gnews';
  onSearchQueryChange: (value: string) => void;
  onAuthorQueryChange: (value: string) => void;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onSourceChange: (value: 'newsapi' | 'gnews') => void;
  onOpenLibrary: () => void;
  onToggleTheme: () => void;
  onRefresh: () => void;
  onGenerateDigest: () => void;
};

const quickTopics = ['ai', 'llm', 'cyber', 'business', 'science'];

export default function CommandBar(props: CommandBarProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        props.onOpen();
      }

      if (event.key === 'Escape' && props.isOpen) {
        props.onClose();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [props]);

  useEffect(() => {
    if (props.isOpen) {
      setQuery('');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [props.isOpen]);

  const actions = useMemo(() => {
    const items = [
      { label: 'Search feed', description: 'Use the current text as a query', icon: Search, run: () => { props.onSearchQueryChange(query || props.searchQuery); props.onRefresh(); } },
      { label: 'Generate AI digest', description: 'Summarize the current feed', icon: Sparkles, run: props.onGenerateDigest },
      { label: 'Open library', description: 'Jump to saved stories', icon: BookOpen, run: props.onOpenLibrary },
      { label: 'Refresh feed', description: 'Fetch the latest stories', icon: RefreshCw, run: props.onRefresh },
      { label: 'Toggle theme', description: 'Cycle light, dark, and system', icon: Settings2, run: props.onToggleTheme },
      { label: 'Source: NewsAPI', description: 'Switch the feed source', icon: Command, run: () => props.onSourceChange('newsapi') },
      { label: 'Source: GNews', description: 'Switch the feed source', icon: Command, run: () => props.onSourceChange('gnews') },
      { label: 'Location: Global', description: 'Switch the location filter', icon: ArrowRight, run: () => props.onLocationChange('global') },
      { label: 'Location: India', description: 'Switch the location filter', icon: ArrowRight, run: () => props.onLocationChange('in') },
      { label: 'Clear dates', description: 'Reset date filters', icon: ArrowRight, run: () => { props.onDateFromChange(''); props.onDateToChange(''); } },
    ];

    quickTopics.forEach((topic) => {
      items.push({
        label: `Jump to ${topic.toUpperCase()}`,
        description: 'Switch to a focused topic feed',
        icon: ArrowRight,
        run: () => props.onCategoryChange(topic),
      });
    });

    return items.filter((item) => {
      if (!query.trim()) return true;
      const haystack = `${item.label} ${item.description}`.toLowerCase();
      return haystack.includes(query.toLowerCase());
    }).slice(0, 10);
  }, [props, query]);

  return (
    <AnimatePresence>
      {props.isOpen ? (
        <motion.div className="fixed inset-0 z-[90] bg-black/45 backdrop-blur-sm px-4 pt-24 sm:px-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div initial={{ y: 24, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 24, opacity: 0, scale: 0.98 }} transition={{ type: 'spring', stiffness: 280, damping: 28 }} className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-border-default bg-primary shadow-2xl">
            <div className="flex items-center gap-3 border-b border-border-default px-4 py-4">
              <Command className="h-5 w-5 text-accent" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search, jump topics, digest, save, refresh..."
                className="w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
              />
              <span className="rounded-lg border border-border-default px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-text-muted">Esc</span>
            </div>

            <div className="max-h-[50vh] overflow-y-auto p-3">
              <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-text-muted">
                Quick actions
              </div>
              <div className="space-y-1">
                {actions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.label}
                      onClick={() => { action.run(); props.onClose(); }}
                      className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors hover:bg-surface"
                    >
                      <span className="rounded-xl bg-accent-light p-2 text-accent"><Icon className="h-4 w-4" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-text-primary">{action.label}</span>
                        <span className="block text-xs text-text-muted">{action.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
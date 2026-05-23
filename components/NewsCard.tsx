"use client";

import { forwardRef, useState } from 'react';
import { Clock, Clock3, ExternalLink, Bookmark, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import type { Article } from '@/lib/medha-library';
import { saveArticleOffline } from '@/lib/offline-store';

interface NewsCardProps {
  article: Article;
  onClick?: () => void;
  bookmarked?: boolean;
  readLater?: boolean;
  onToggleBookmark?: () => void;
  onToggleReadLater?: () => void;
}

const NewsCard = forwardRef<HTMLElement, NewsCardProps>(function NewsCard(
  {
    article,
    onClick,
    bookmarked = false,
    readLater = false,
    onToggleBookmark,
    onToggleReadLater,
  }: NewsCardProps,
  ref
) {
  const [imageError, setImageError] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [summarizing, setSummarizing] = useState(false);
  const [flavor, setFlavor] = useState<'short' | 'medium' | 'long'>('short');
  const [summaryId, setSummaryId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);

  const timeAgo = formatDistanceToNow(new Date(article.publishedAt), {
    addSuffix: true,
  });
  const freshnessLabel = typeof article.freshnessMinutes === 'number'
    ? article.freshnessMinutes < 60
      ? `${article.freshnessMinutes}m fresh`
      : `${Math.round(article.freshnessMinutes / 60)}h fresh`
    : timeAgo;
  const sourceBadge = article.dataSource === 'mock' || article.feedState === 'mock'
    ? 'Fallback data'
    : article.feedState === 'cached'
      ? 'Cached'
      : 'Live data';

  const categoryStyles: Record<string, string> = {
    ai: 'bg-blue-50 text-blue-700 border-blue-200',
    llm: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    cyber: 'bg-red-50 text-red-700 border-red-200',
    webdev: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    devops: 'bg-slate-50 text-slate-700 border-slate-200',
    repos: 'bg-gray-50 text-gray-700 border-gray-200',
    companies: 'bg-teal-50 text-teal-700 border-teal-200',
    business: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    jobs: 'bg-lime-50 text-lime-700 border-lime-200',
    research: 'bg-violet-50 text-violet-700 border-violet-200',
    science: 'bg-purple-50 text-purple-700 border-purple-200',
    movies: 'bg-pink-50 text-pink-700 border-pink-200',
    series: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    anime: 'bg-rose-50 text-rose-700 border-rose-200',
    comics: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    music: 'bg-orange-50 text-orange-700 border-orange-200',
    sports: 'bg-green-50 text-green-700 border-green-200',
    racing: 'bg-red-50 text-red-700 border-red-200',
    general: 'bg-amber-50 text-amber-700 border-amber-200',
    upsc: 'bg-sky-50 text-sky-700 border-sky-200',
    technology: 'bg-blue-50 text-blue-700 border-blue-200',
  };

  return (
    <motion.article 
      ref={ref}
      layout
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      whileHover={{ y: -6, scale: 1.02 }}
      onClick={onClick}
      className={`group anthropic-card overflow-hidden ${onClick ? 'cursor-pointer' : ''}`}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-surface">
        {article.image && !imageError ? (
          <img
            src={article.image}
            alt={article.title}
            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.25,0.1,0.25,1.0)] group-hover:scale-110"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-accent-light to-surface">
            <span className="text-5xl opacity-40">📰</span>
          </div>
        )}
        
        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border backdrop-blur-sm ${
              categoryStyles[article.category] || categoryStyles.general
            }`}
          >
            {article.category.charAt(0).toUpperCase() + article.category.slice(1)}
          </span>
        </div>

        {/* Bookmark Button */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleBookmark?.();
            }}
            className="p-2 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-white transition-all shadow-sm"
            aria-label={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
          >
            <Bookmark
              className={`w-4 h-4 transition-colors ${
                bookmarked ? 'fill-accent text-accent' : 'text-text-muted'
              }`}
            />
          </button>

          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              saveArticleOffline(article).then(() => alert('Saved for offline reading'));
            }}
            className="p-2 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-white transition-all shadow-sm"
            aria-label="Save offline"
          >
            <svg className="w-4 h-4 text-text-muted" viewBox="0 0 24 24" fill="none"><path d="M12 5v10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M19 12l-7 7-7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>

          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleReadLater?.();
            }}
            className="p-2 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-white transition-all shadow-sm"
            aria-label={readLater ? 'Remove from read later' : 'Save for read later'}
          >
            <Clock3
              className={`w-4 h-4 transition-colors ${
                readLater ? 'text-accent' : 'text-text-muted'
              }`}
            />
          </button>
        </div>

        {/* Bottom gradient */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
      </div>

      {/* Content */}
      <div className="p-5 space-y-3">
        {/* Source & Time */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-accent">{article.source}</span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] ${article.reliability === 'fallback' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
              {sourceBadge}
            </span>
          </div>
          <div className="flex items-center space-x-1 text-text-muted">
            <Clock className="w-3.5 h-3.5" />
            <span>{freshnessLabel}</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-display text-lg leading-snug text-text-primary group-hover:text-accent transition-colors duration-400 line-clamp-2">
          {article.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-text-secondary leading-relaxed line-clamp-3">
          {article.description}
        </p>

        {/* Read More */}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center space-x-1.5 text-sm font-medium text-accent hover:text-accent-hover transition-colors group/link pt-1"
        >
          <span>Read article</span>
          <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-0.5" />
        </a>

        <div className="pt-3">
          {summary ? (
            <div className="rounded-lg border border-border-default bg-primary p-3 text-sm text-text-secondary">
              <div className="flex items-start justify-between mb-2">
                <strong className="text-text-primary">Summary ({flavor})</strong>
                <button
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); setSummary(null); }}
                  className="text-xs text-text-muted"
                >
                  Clear
                </button>
              </div>
              <p>{summary}</p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex overflow-hidden rounded-xl border border-border-default bg-surface">
                {(['short', 'medium', 'long'] as const).map((option) => (
                  <button
                    key={option}
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setFlavor(option); }}
                    className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors ${flavor === option ? 'bg-accent text-white' : 'text-text-secondary hover:bg-border-default'}`}
                  >
                    {option}
                  </button>
                ))}
              </div>
                  <button
                    onClick={async (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const text = `${article.title}\n\n${article.description || ''}`.trim();
                      if (!text) return;
                      setSummarizing(true);
                      try {
                        const res = await fetch('/api/summarize', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ text, flavor, deterministic: true }),
                        });
                        const j = await res.json();
                        if (j?.success && j.summary) { setSummary(j.summary); setSummaryId(j.id || null); }
                        else setSummary('Could not generate summary.');
                      } catch (err) {
                        console.error('Summary error', err);
                        setSummary('Error generating summary.');
                      } finally {
                        setSummarizing(false);
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent-hover transition-colors"
                  >
                    {summarizing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generate summary'}
                  </button>
            </div>
          )}
        </div>
            {summary ? (
              summaryId ? (
                <div className="mt-3 flex gap-2">
                  <button onClick={async () => { await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: summaryId, action: 'approve' }) }); alert('Approved'); }} className="px-3 py-1 rounded-xl bg-emerald-600 text-white">Approve</button>
                  <button onClick={async () => { const note = prompt('Reason for rejection?') || ''; await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: summaryId, action: 'reject', note }) }); alert('Rejected'); }} className="px-3 py-1 rounded-xl border">Reject</button>
                  <button onClick={() => setEditMode((s) => !s)} className="px-3 py-1 rounded-xl border">{editMode ? 'Done' : 'Edit'}</button>
                  {editMode ? <button onClick={async () => { const edited = summary || ''; await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: summaryId, action: 'edit', editedSummary: edited }) }); alert('Saved edit'); setEditMode(false); }} className="px-3 py-1 rounded-xl border">Save edit</button> : null}
                </div>
              ) : null
            ) : null}
      </div>
    </motion.article>
  );
});

export default NewsCard;

"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, ArrowRight } from 'lucide-react';

export type DigestResult = {
  title: string;
  summary: string;
  whyItMatters: string;
  highlights: string[];
  actionItems: string[];
  topStories: Array<{ title: string; source: string; whyItMatters: string }>;
};

type DigestPanelProps = {
  digest: DigestResult | null;
  loading: boolean;
  onClose: () => void;
};

export default function DigestPanel({ digest, loading, onClose }: DigestPanelProps) {
  return (
    <AnimatePresence>
      {digest || loading ? (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="mb-8 rounded-3xl border border-border-default bg-secondary p-5 shadow-card"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="rounded-xl bg-accent-light p-2 text-accent"><Sparkles className="h-4 w-4" /></span>
              <div>
                <h3 className="font-display text-xl text-text-primary">AI digest</h3>
                <p className="text-sm text-text-muted">A calm summary of the current feed.</p>
              </div>
            </div>
            <button onClick={onClose} className="rounded-xl p-2 text-text-muted hover:bg-surface hover:text-text-primary" aria-label="Close digest">
              <X className="h-4 w-4" />
            </button>
          </div>

              {loading ? (
            <div className="rounded-2xl border border-dashed border-border-default bg-primary p-6 text-sm text-text-muted">
              Generating your digest…
            </div>
          ) : digest ? (
            <div className="space-y-5">
              <div>
                <h4 className="text-lg font-semibold text-text-primary">{digest.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{digest.summary}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-border-default bg-primary p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted">Why it matters</p>
                  <p className="mt-2 text-sm text-text-secondary">{digest.whyItMatters}</p>
                </div>
                <div className="rounded-2xl border border-border-default bg-primary p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted">Next actions</p>
                  <ul className="mt-2 space-y-2 text-sm text-text-secondary">
                    {digest.actionItems.map((item) => (
                      <li key={item} className="flex items-start gap-2"><ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted">Highlights</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {digest.highlights.map((item) => (
                    <span key={item} className="rounded-full bg-accent-light px-3 py-1 text-xs font-medium text-accent">{item}</span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted">Top stories</p>
                <div className="mt-3 space-y-3">
                  {digest.topStories.map((story) => (
                    <div key={`${story.title}-${story.source}`} className="rounded-2xl border border-border-default bg-primary p-4">
                      <div className="flex items-center justify-between gap-3">
                        <h5 className="font-medium text-text-primary">{story.title}</h5>
                        <span className="text-xs text-text-muted">{story.source}</span>
                      </div>
                      <p className="mt-2 text-sm text-text-secondary">{story.whyItMatters}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
              ) : digest ? (
                <>
                  {/* existing digest rendering above */}
                  <div className="mt-4 flex gap-2">
                    <button onClick={async () => { const id = (digest as any).id; if (!id) return alert('No id available for feedback'); await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action: 'approve' }) }); alert('Digest approved'); }} className="px-3 py-2 rounded-xl bg-emerald-600 text-white">Approve digest</button>
                    <button onClick={async () => { const id = (digest as any).id; if (!id) return alert('No id available for feedback'); const note = prompt('Feedback note') || ''; await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action: 'reject', note }) }); alert('Digest rejected'); }} className="px-3 py-2 rounded-xl border">Reject digest</button>
                  </div>
                </>
              ) : null}
        </motion.section>
      ) : null}
    </AnimatePresence>
  );
}
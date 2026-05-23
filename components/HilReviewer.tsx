"use client";

import { useEffect, useState } from 'react';

type SummaryItem = {
  id: string;
  summary: string;
  source?: string;
  createdAt?: string;
  approved?: boolean | null;
  feedback?: string | null;
};

export default function HilReviewer({ onClose }: { onClose?: () => void }) {
  const [items, setItems] = useState<SummaryItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchList = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/feedback');
      const j = await res.json();
      if (j?.success && Array.isArray(j.summaries)) setItems(j.summaries as SummaryItem[]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchList(); }, []);

  const doAction = async (id: string, action: 'approve' | 'reject' | 'edit', payload?: any) => {
    try {
      await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action, ...payload }) });
      await fetchList();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-6">
      <div className="w-full max-w-3xl bg-secondary border border-border-default rounded-2xl shadow-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Human-in-the-loop — Reviews</h3>
          <div className="flex items-center gap-2">
            <button onClick={() => fetchList()} className="px-3 py-1 rounded-xl border">Refresh</button>
            <button onClick={() => onClose?.()} className="px-3 py-1 rounded-xl">Close</button>
          </div>
        </div>

        {loading ? <div className="text-sm text-text-muted">Loading…</div> : null}

        <div className="space-y-3 max-h-[60vh] overflow-y-auto">
          {items.map((it) => (
            <div key={it.id} className="p-3 rounded-xl border bg-primary">
              <div className="flex items-start justify-between">
                <div className="flex-1 pr-4">
                  <div className="text-sm text-text-muted">{it.source} · {it.createdAt}</div>
                  <p className="mt-2 text-text-primary">{it.summary}</p>
                  {it.feedback ? <div className="mt-2 text-xs text-text-muted">Feedback: {it.feedback}</div> : null}
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => doAction(it.id, 'approve')} className="px-3 py-1 rounded-xl bg-emerald-600 text-white">Approve</button>
                  <button onClick={() => { const note = prompt('Reason for rejection?') || ''; doAction(it.id, 'reject', { note }); }} className="px-3 py-1 rounded-xl border">Reject</button>
                  <button onClick={() => { const edited = prompt('Edit summary', it.summary) || it.summary; doAction(it.id, 'edit', { editedSummary: edited }); }} className="px-3 py-1 rounded-xl border">Edit</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

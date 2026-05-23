import { NextResponse } from 'next/server';
import { readJson, writeJson } from '@/lib/server-store';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, action, note, editedSummary } = body || {};
    if (!id || !action) return NextResponse.json({ success: false, error: 'Missing id or action' }, { status: 400 });

    const store = await readJson('summaries.json', [] as any[]);
    const idx = store.findIndex((s) => s.id === id);
    if (idx === -1) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });

    if (action === 'approve') {
      store[idx].approved = true;
      store[idx].feedback = note || null;
    } else if (action === 'reject') {
      store[idx].approved = false;
      store[idx].feedback = note || null;
    } else if (action === 'edit') {
      store[idx].summary = editedSummary || store[idx].summary;
      store[idx].approved = null;
      store[idx].feedback = note || null;
    }

    await writeJson('summaries.json', store);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Feedback error', error);
    return NextResponse.json({ success: false, error: 'Internal error' }, { status: 500 });
  }
}

export async function GET() {
  const list = await readJson('summaries.json', [] as any[]);
  return NextResponse.json({ success: true, summaries: list.slice(0, 200) });
}

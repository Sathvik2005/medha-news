import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { writeJson, readJson } from '@/lib/server-store';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text, flavor = 'short', deterministic = false } = body || {};

    if (!text) {
      return NextResponse.json({ success: false, error: 'No text provided' }, { status: 400 });
    }

    const OPENAI_KEY = process.env.OPENAI_API_KEY;
    let summary = null;
    let source: 'openai' | 'mock' = 'mock';

    if (OPENAI_KEY) {
      try {
        const prompt = `Summarize the following article in ${flavor} length:${deterministic ? ' Use deterministic output.' : ''}\n\n${text}`;
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${OPENAI_KEY}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            max_tokens: flavor === 'short' ? 120 : flavor === 'medium' ? 300 : 600,
            temperature: deterministic ? 0 : 0.7,
          }),
        });

        const data = await res.json();
        const reply = data?.choices?.[0]?.message?.content || null;
        if (reply) {
          summary = reply;
          source = 'openai';
        }
      } catch (err) {
        console.error('OpenAI summary error', err);
      }
    }

    if (!summary) {
      const sentences = text.split(/[.\n]+/).map((s: string) => s.trim()).filter(Boolean);
      if (flavor === 'short') summary = sentences.slice(0, 2).join('. ') + '.';
      else if (flavor === 'medium') summary = sentences.slice(0, 4).join('. ') + '.';
      else summary = sentences.slice(0, 8).join('. ') + '.';
      source = 'mock';
    }

    // persist generated summary for HIL review
    const id = uuidv4();
    const store = await readJson('summaries.json', [] as any[]);
    store.unshift({ id, text, flavor, deterministic: Boolean(deterministic), summary, source, createdAt: new Date().toISOString(), approved: null, feedback: null });
    await writeJson('summaries.json', store.slice(0, 200));

    return NextResponse.json({ success: true, summary, source, id });
  } catch (error) {
    console.error('Summarize route error', error);
    return NextResponse.json({ success: false, error: 'Internal error' }, { status: 500 });
  }
}

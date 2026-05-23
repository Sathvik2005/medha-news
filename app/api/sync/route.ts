import { NextResponse } from 'next/server';
import { readJson, writeJson } from '@/lib/server-store';

export async function GET() {
  const data = await readJson('library.json', null);
  return NextResponse.json({ success: true, library: data });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body) return NextResponse.json({ success: false, error: 'No body' }, { status: 400 });
    await writeJson('library.json', body);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Sync error', err);
    return NextResponse.json({ success: false, error: 'Internal' }, { status: 500 });
  }
}

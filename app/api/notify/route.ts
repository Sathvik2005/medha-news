import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const SUBS_PATH = path.join(process.cwd(), 'data', 'subscriptions.json');

async function readSubs() {
  try {
    const raw = await fs.promises.readFile(SUBS_PATH, 'utf-8');
    return JSON.parse(raw || '[]');
  } catch {
    return [];
  }
}

async function writeSubs(subs: any[]) {
  await fs.promises.mkdir(path.dirname(SUBS_PATH), { recursive: true });
  await fs.promises.writeFile(SUBS_PATH, JSON.stringify(subs, null, 2), 'utf-8');
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const op = url.searchParams.get('op');
    if (op === 'publicKey') {
      const key = process.env.VAPID_PUBLIC_KEY || null;
      return NextResponse.json({ publicKey: key });
    }
    if (op === 'list') {
      const subs = await readSubs();
      return NextResponse.json({ success: true, subscriptions: subs });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Notify GET error', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { action } = body || {};

    if (action === 'subscribe') {
      const { subscription } = body;
      if (!subscription?.endpoint) {
        return NextResponse.json({ success: false, error: 'Invalid subscription' }, { status: 400 });
      }
      const subs = await readSubs();
      const exists = subs.find((s: any) => s.endpoint === subscription.endpoint);
      if (!exists) {
        subs.push(subscription);
        await writeSubs(subs);
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'send') {
      const { title = 'Medha', message = 'Notification from Medha' } = body || {};
      const subs = await readSubs();

      // Attempt to use web-push if available and VAPID keys set
      try {
        const VAPID_PUBLIC = process.env.VAPID_PUBLIC_KEY;
        const VAPID_PRIVATE = process.env.VAPID_PRIVATE_KEY;
        const webpush = require('web-push');
        if (VAPID_PUBLIC && VAPID_PRIVATE) {
          webpush.setVapidDetails('mailto:admin@example.com', VAPID_PUBLIC, VAPID_PRIVATE);
          await Promise.all(subs.map((s: any) => webpush.sendNotification(s, JSON.stringify({ title, message })).catch((err: any) => {
            console.error('Push send failed for', s.endpoint, err?.message || err);
          })));
          return NextResponse.json({ success: true, sent: true });
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        console.warn('web-push not available or failed', errorMessage);
      }

      // Fallback: just log and pretend success
      console.log('Would send push to', subs.length, 'subscriptions:', { title, message });
      return NextResponse.json({ success: true, sent: false, reason: 'no_web_push' });
    }

    // Default: echo
    console.log('Notify request received', body);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Notify error', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

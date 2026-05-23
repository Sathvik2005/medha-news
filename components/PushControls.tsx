"use client";

import { useEffect, useState } from 'react';

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function PushControls() {
  const [supported, setSupported] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSupported('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window);
    (async () => {
      if (!('serviceWorker' in navigator)) return;
      try {
        const reg = await navigator.serviceWorker.ready;
        const s = await reg.pushManager.getSubscription();
        setSubscribed(Boolean(s));
      } catch (e) {
        console.warn('PushControls init error', e);
      }
    })();
  }, []);

  const enable = async () => {
    setLoading(true);
    try {
      if (Notification.permission !== 'granted') {
        await Notification.requestPermission();
      }
      if (Notification.permission !== 'granted') {
        alert('Please enable notifications in your browser settings');
        setLoading(false);
        return;
      }

      const pub = await fetch('/api/notify?op=publicKey').then((r) => r.json()).then((j) => j.publicKey);
      const reg = await navigator.serviceWorker.ready;
      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: pub ? urlBase64ToUint8Array(pub) : undefined,
      } as any);

      await fetch('/api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'subscribe', subscription }) });
      setSubscribed(true);
    } catch (err) {
      console.error('Enable push failed', err);
      alert('Failed to enable push: ' + (err as any)?.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  const sendTest = async () => {
    setLoading(true);
    try {
      await fetch('/api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'send', title: 'Medha test', message: 'This is a test notification.' }) });
      alert('Server accepted send request (actual delivery depends on server VAPID configuration).');
    } catch (err) {
      console.error('Send test failed', err);
      alert('Failed to send test: ' + (err as any)?.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  if (!supported) {
    return <div className="text-sm text-text-muted">Push notifications are not supported in this browser.</div>;
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <button onClick={enable} disabled={loading || subscribed} className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover transition-colors">
          Enable push
        </button>
        <button onClick={sendTest} disabled={loading || !subscribed} className="inline-flex items-center gap-2 rounded-xl border border-border-default px-4 py-2.5 text-sm font-medium text-text-secondary hover:bg-surface transition-colors">
          Send test
        </button>
      </div>
      <p className="text-xs text-text-muted">Subscribed: {subscribed ? 'Yes' : 'No'}</p>
    </div>
  );
}

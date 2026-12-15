// Save / remove a reminder subscription, or send a test notification.
import * as webpush from 'web-push';
import { sha, enc, save, remove, send, clip } from '../lib/util.js';

export default async function handler(req, res) {
  try {
    const b = req.body || {};
    const ep = b.sub?.endpoint || b.endpoint;
    if (typeof ep !== 'string' || !/^https:\/\//.test(ep) || ep.length > 1000) return send(res, 400, { error: 'bad subscription' });
    const path = `push/${sha(ep)}.txt`;
    if (req.method === 'DELETE') { await remove(path).catch(() => {}); return send(res, 200, { ok: true }); }
    if (req.method !== 'POST') return send(res, 405, { error: 'method' });
    const hour = Number(b.hour), tz = clip(b.tz, 64);
    if (!(hour >= 0 && hour <= 23)) return send(res, 400, { error: 'bad hour' });
    try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); } catch { return send(res, 400, { error: 'bad tz' }); }
    const sub = { endpoint: ep, keys: { p256dh: clip(b.sub?.keys?.p256dh, 200), auth: clip(b.sub?.keys?.auth, 100) } };
    if (b.test) {
      webpush.setVapidDetails(process.env.VAPID_SUBJECT, process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
      await webpush.sendNotification(sub, JSON.stringify({ title: 'ReMINDER', body: 'Reminders are on. See you at check-in time.', url: '/#today' }));
    }
    await save(path, enc({ sub, hour, tz }));
    send(res, 200, { ok: true });
  } catch (e) { console.error(e); send(res, 500, { error: 'server' }); }
}

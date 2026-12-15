// Runs hourly (vercel.json). Sends the daily check-in reminder to anyone whose
// chosen local hour matches now.
import * as webpush from 'web-push';
import { dec, load, listAll, remove, send, safeEq } from '../lib/util.js';

const LINES = [
  'How are you, really? Take one honest minute.',
  'Time to check in with yourself.',
  'A quick check-in keeps your streak alive.',
  'Pause. Breathe. Check in.',
  'Your daily minute is waiting.'
];
export default async function handler(req, res) {
  if (!safeEq(req.headers.authorization, `Bearer ${process.env.CRON_SECRET}`)) return send(res, 401, { error: 'unauthorized' });
  webpush.setVapidDetails(process.env.VAPID_SUBJECT, process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  const now = new Date(), blobs = await listAll('push/');
  let sent = 0, dropped = 0;
  await Promise.all(blobs.map(async b => {
    try {
      const t = await load(b.pathname); if (!t) return;
      const { sub, hour, tz } = dec(t);
      const h = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: tz }).format(now));
      if (h !== hour) return;
      await webpush.sendNotification(sub, JSON.stringify({ title: 'ReMINDER', body: LINES[now.getUTCDate() % LINES.length], url: '/#today' }));
      sent++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) { await remove(b.pathname).catch(() => {}); dropped++; }
      else console.error(e);
    }
  }));
  send(res, 200, { ok: true, checked: blobs.length, sent, dropped });
}

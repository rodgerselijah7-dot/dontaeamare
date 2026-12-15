// Feedback sent from Settings. Stored encrypted; read from /admin.
import crypto from 'node:crypto';
import { enc, save, send, clip } from '../lib/util.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  try {
    const b = req.body || {};
    if (b.website) return send(res, 200, { ok: true }); // honeypot
    const r = { kind: 'feedback', note: clip(b.note, 1500).trim(), rating: clip(b.rating, 30), contact: clip(b.contact, 120).trim(), at: Date.now() };
    if (!r.note && !r.rating) return send(res, 400, { error: 'Empty feedback.' });
    await save(`req/${Date.now()}-${crypto.randomBytes(6).toString('hex')}.txt`, enc(r));
    send(res, 200, { ok: true });
  } catch (e) { console.error(e); send(res, 500, { error: 'server' }); }
}

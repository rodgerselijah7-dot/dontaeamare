// Encrypted backup + sync. The browser encrypts with a key derived from the user's
// sync code before upload, so the server only ever stores ciphertext.
import { sha, save, load, remove, send } from '../lib/util.js';

const ok = id => /^[a-f0-9]{64}$/.test(id || '');
export default async function handler(req, res) {
  try {
    const id = req.method === 'GET' || req.method === 'DELETE' ? req.query.id : req.body?.id;
    if (!ok(id)) return send(res, 400, { error: 'bad id' });
    const path = `sync/${sha('dm-sync:' + id)}.txt`;
    if (req.method === 'GET') {
      const t = await load(path);
      return t ? send(res, 200, JSON.parse(t)) : send(res, 404, { error: 'none' });
    }
    if (req.method === 'PUT') {
      const { data, updatedAt } = req.body || {};
      if (typeof data !== 'string' || data.length > 3_000_000 || !Number.isFinite(updatedAt)) return send(res, 400, { error: 'bad payload' });
      await save(path, JSON.stringify({ data, updatedAt }));
      return send(res, 200, { ok: true, updatedAt });
    }
    if (req.method === 'DELETE') { await remove(path).catch(() => {}); return send(res, 200, { ok: true }); }
    send(res, 405, { error: 'method' });
  } catch (e) { console.error(e); send(res, 500, { error: 'server' }); }
}

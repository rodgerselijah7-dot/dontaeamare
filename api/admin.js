// Request inbox for DARE staff. Requires the ADMIN_KEY env var in the x-admin-key header.
import { dec, load, listAll, remove, send, safeEq } from '../lib/util.js';

export default async function handler(req, res) {
  if (!safeEq(req.headers['x-admin-key'], process.env.ADMIN_KEY)) return send(res, 401, { error: 'unauthorized' });
  try {
    if (req.method === 'DELETE') {
      const p = String(req.query.p || '');
      if (!/^req\/[\w-]+\.txt$/.test(p)) return send(res, 400, { error: 'bad path' });
      await remove(p); return send(res, 200, { ok: true });
    }
    const blobs = await listAll('req/');
    const items = (await Promise.all(blobs.map(async b => {
      try { return { p: b.pathname, ...dec(await load(b.pathname)) }; } catch { return null; }
    }))).filter(Boolean).sort((a, b) => b.at - a.at);
    send(res, 200, { items });
  } catch (e) { console.error(e); send(res, 500, { error: 'server' }); }
}

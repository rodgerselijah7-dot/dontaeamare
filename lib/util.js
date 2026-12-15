import crypto from 'node:crypto';
import { put, get, del, list } from '@vercel/blob';

export const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const KEY = () => crypto.createHash('sha256').update(process.env.DATA_KEY || '').digest();

export function enc(obj) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', KEY(), iv);
  const ct = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), ct].map(b => b.toString('base64')).join('.');
}
export function dec(str) {
  const [iv, tag, ct] = str.split('.').map(s => Buffer.from(s, 'base64'));
  const d = crypto.createDecipheriv('aes-256-gcm', KEY(), iv);
  d.setAuthTag(tag);
  return JSON.parse(Buffer.concat([d.update(ct), d.final()]).toString('utf8'));
}

const OPT = { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'text/plain', cacheControlMaxAge: 60 };
export const save = (path, text) => put(path, text, OPT);
export async function load(path) {
  const r = await get(path, { access: 'private', useCache: false });
  if (!r || !r.stream) return null;
  return await new Response(r.stream).text();
}
export async function listAll(prefix) {
  let cursor, out = [];
  do { const r = await list({ prefix, cursor, limit: 1000 }); out = out.concat(r.blobs); cursor = r.hasMore ? r.cursor : undefined; } while (cursor);
  return out;
}
export const remove = p => del(p);

export function send(res, code, body) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(code).json(body);
}
export function safeEq(a, b) {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
}
export const clip = (s, n) => String(s ?? '').slice(0, n);

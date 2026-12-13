// Founders Society RSVP endpoint (Vercel serverless function, CommonJS)
//
// POST /api/rsvp                 -> save a new RSVP, returns { ok, token, waitlist }
// POST /api/rsvp {update:true}   -> add the optional step-2 answers (needs the token from step 1)
// GET  /api/rsvp?stats=1         -> { taken, capacity } for the seats-left counter
// GET  /api/rsvp?key=ADMIN_KEY   -> download all RSVPs as CSV
//
// Environment variables (Vercel -> dontaeamare -> Settings -> Environment Variables):
//   UPSTASH_REDIS_REST_URL     required for online RSVPs
//   UPSTASH_REDIS_REST_TOKEN   required for online RSVPs
//   ADMIN_KEY                  required for the CSV download
//   LAUNCH_CAPACITY            optional, default 30
//   RESEND_API_KEY + FROM_EMAIL  optional, turn on confirmation emails
// Until the two UPSTASH variables are set, the page offers an email RSVP instead.

const LAUNCH = {
  title: 'The Founders Society: Public Launch',
  date: '2027-02-06', start: '18:00', end: '21:00',
  dateLabel: 'Saturday, February 6, 2027 · 6–9 PM',
  place: 'LVTDTF storefront, 8614 Calmont Ave, Fort Worth, TX 76116',
};
const PAGE_URL = 'https://dontaeamare.com/founders';
const K = { emails: 'founders:emails', seats: 'founders:seats', rec: (e) => `founders:rsvp:${e}` };
const CAPACITY = () => Number(process.env.LAUNCH_CAPACITY || 30);
const configured = () => !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);

async function redis(command) {
  const r = await fetch(process.env.UPSTASH_REDIS_REST_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || `Redis error ${r.status}`);
  return j.result;
}

const clean = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toCsv(rows) {
  const cols = ['created_at', 'name', 'email', 'phone', 'rsvp_for', 'waitlist', 'pillars', 'heard', 'building'];
  const esc = (v) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
}

function googleCalLink() {
  const st = (t) => LAUNCH.date.replace(/-/g, '') + 'T' + t.replace(':', '') + '00';
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + `&text=${encodeURIComponent(LAUNCH.title)}&dates=${st(LAUNCH.start)}/${st(LAUNCH.end)}`
    + `&ctz=America%2FChicago&location=${encodeURIComponent(LAUNCH.place)}`;
}

async function sendConfirmation(rec) {
  const key = process.env.RESEND_API_KEY, from = process.env.FROM_EMAIL;
  if (!key || !from) return;
  const first = escHtml(rec.name.split(' ')[0]);
  const forLaunch = /launch|both/i.test(rec.rsvp_for), founding = /founding|both/i.test(rec.rsvp_for), open = /membership/i.test(rec.rsvp_for);
  let subject, body;
  if (rec.waitlist === 'yes') { subject = "You're on the Founders Society waitlist"; body = `<p>The launch is full right now, so you're on the waitlist. We'll email you if a seat opens.</p>`; }
  else if (open) { subject = 'Welcome to The Founders Society'; body = `<p>You're in. The next sessions and this month's theme are on <a href="${PAGE_URL}">${PAGE_URL}</a>.</p>`; }
  else if (forLaunch) { subject = 'Your seat is saved: Founders Society launch'; body = `<p>Your seat for the public launch is saved.</p><p><strong>${escHtml(LAUNCH.dateLabel)}</strong><br>${escHtml(LAUNCH.place)}</p><p><a href="${googleCalLink()}">Add it to Google Calendar</a></p>`; }
  else { subject = 'Founders circle request received'; body = ''; }
  if (founding && rec.waitlist !== 'yes') body += `<p>Founding circle spots are invite-only. Don will reach out before January 31.</p>`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#111"><p>Hi ${first},</p>${body}<p>Mind. Body. Money. One system.<br>The Founders Society, a DARE community</p></div>`;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [rec.email], subject, html }),
    });
    if (!r.ok) console.error('Confirmation email failed:', r.status, await r.text());
  } catch (e) { console.error('Confirmation email error:', e); }
}

module.exports = async function handler(req, res) {
  try {
    res.setHeader('Cache-Control', 'no-store');
    if (!configured()) return res.status(503).json({ error: 'not_configured' });

    if (req.method === 'GET') {
      if (req.query.stats) {
        const taken = Number((await redis(['GET', K.seats])) || 0);
        return res.status(200).json({ taken, capacity: CAPACITY() });
      }
      if (!process.env.ADMIN_KEY || req.query.key !== process.env.ADMIN_KEY) return res.status(401).json({ error: 'Unauthorized' });
      const emails = (await redis(['LRANGE', K.emails, '0', '-1'])) || [];
      const raw = emails.length ? await redis(['MGET', ...emails.map(K.rec)]) : [];
      const rows = raw.map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="founders-society-rsvps.csv"');
      return res.status(200).send(toCsv(rows));
    }

    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'Method not allowed' }); }

    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const email = clean(b.email, 160).toLowerCase();

    if (b.update) {
      if (!EMAIL_RE.test(email) || !b.token) return res.status(400).json({ error: 'Missing details.' });
      const raw = await redis(['GET', K.rec(email)]);
      if (!raw) return res.status(404).json({ error: 'RSVP not found.' });
      const rec = JSON.parse(raw);
      if (rec.token !== b.token) return res.status(403).json({ error: 'Not allowed.' });
      rec.pillars = (Array.isArray(b.pillars) ? b.pillars : []).map((p) => clean(p, 40)).slice(0, 3).join('; ');
      rec.heard = clean(b.heard, 60);
      rec.building = clean(b.building, 600);
      await redis(['SET', K.rec(email), JSON.stringify(rec)]);
      return res.status(200).json({ ok: true });
    }

    if (b.company) return res.status(200).json({ ok: true }); // honeypot
    const name = clean(b.name, 100);
    if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Please enter a valid email.' });
    if (b.age_confirm !== true) return res.status(400).json({ error: 'Members must be 21 or older.' });

    const rec = {
      created_at: new Date().toISOString(), name, email,
      phone: clean(b.phone, 40), rsvp_for: clean(b.rsvp_for, 80) || 'Public launch',
      waitlist: 'no', pillars: '', heard: '', building: '', token: globalThis.crypto.randomUUID(),
    };
    const isNew = await redis(['SET', K.rec(email), JSON.stringify(rec), 'NX']);
    if (isNew === null) return res.status(200).json({ ok: true, duplicate: true });

    if (/launch|both/i.test(rec.rsvp_for)) {
      const taken = await redis(['INCR', K.seats]);
      if (taken > CAPACITY()) { await redis(['DECR', K.seats]); rec.waitlist = 'yes'; await redis(['SET', K.rec(email), JSON.stringify(rec)]); }
    }
    await redis(['RPUSH', K.emails, email]);
    await sendConfirmation(rec);
    return res.status(200).json({ ok: true, token: rec.token, waitlist: rec.waitlist === 'yes' });
  } catch (err) {
    console.error('RSVP error:', err);
    return res.status(500).json({ error: 'Could not save your RSVP. Please try again.' });
  }
};

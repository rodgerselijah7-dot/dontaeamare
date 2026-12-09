// Server-side gate for the DARE cardholder portal.
// The valid card codes live in the DARE_TOKENS environment variable (comma-separated),
// so they never appear in the page source.
export const config = { matcher: '/:path*' };

const DENIED = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="robots" content="noindex"><title>DARE</title><link href="https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:wght@300&display=swap" rel="stylesheet"><style>html,body{margin:0;height:100%;background:#000;color:#EDEAE6;font-family:'Barlow Condensed',sans-serif}body{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:2rem;box-sizing:border-box}.m{font-family:'Anton',sans-serif;font-size:3rem;letter-spacing:.22em;margin-bottom:2rem}.l{font-size:.7rem;letter-spacing:.3em;color:#444;font-weight:300;margin-bottom:.6rem}.r{width:24px;height:1px;background:#1A1A1A;margin:1.4rem auto}</style></head><body><div class="m">DARE</div><div class="l">THIS PAGE DOES NOT EXIST</div><div class="r"></div><div class="l">ACCESS IS CARD-ONLY</div></body></html>`;

function denied() {
  return new Response(DENIED, {
    status: 404,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
  });
}

export default function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname !== '/' && url.pathname !== '/index.html') return denied();
  const token = url.searchParams.get('t') || '';
  const valid = (process.env.DARE_TOKENS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!token || !valid.includes(token)) return denied();
  // valid card: continue to the portal page
  return new Response(null, { headers: { 'x-middleware-next': '1', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}

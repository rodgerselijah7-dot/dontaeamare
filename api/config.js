export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ok: true,
    vapid: process.env.VAPID_PUBLIC_KEY || null,
    push: !!(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY),
    sync: !!process.env.BLOB_READ_WRITE_TOKEN,
    requests: !!process.env.BLOB_READ_WRITE_TOKEN
  });
}

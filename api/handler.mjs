import { assess, reportText } from './report.mjs';
import { sendReport } from './mail.mjs';

const recent = new Map();
let requests = 0;
let reset = 0;
// Per-process backstop. Set an ingress quota before enabling public mail.
function allow(email) {
  const now = Date.now();
  if (now >= reset) { requests = 0; reset = now + 3600000; }
  if (++requests > 100) return false;
  for (const [key, when] of recent) if (now - when >= 3600000) recent.delete(key);
  if (recent.size >= 50 || recent.has(email)) return false;
  recent.set(email, now);
  return true;
}

export async function handle(req, { preview = false, deliver = sendReport } = {}) {
  const fail = status => ({ status, body: { error: true } });
  if (req.method !== 'POST') return fail(405);
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] ?? '')) return fail(415);
  if (Buffer.byteLength(JSON.stringify(req.body ?? null)) > 8192) return fail(413);
  const report = assess(req.body);
  if (!report) return fail(400);
  if (!preview) {
    const key = req.body.email.toLowerCase();
    if (!allow(key)) return fail(429);
    try {
      await deliver(req.body.email, reportText(report, req.body.followUp));
    } catch {
      recent.delete(key);
      return fail(503);
    }
  }
  return { status: 200, body: { report, preview } };
}

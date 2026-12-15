// Admin password check.
// The password below always works. If ADMIN_PASSWORD is also set in Vercel, that one works too.
import { timingSafeEqual } from 'node:crypto';

const HARDCODED_PASSWORD = 'mark2232';

function same(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function isAdmin(request) {
  const given = request.headers.get('x-admin-key') || '';
  if (!given) return false;
  if (same(given, HARDCODED_PASSWORD)) return true;
  const fromVercel = process.env.ADMIN_PASSWORD || '';
  return fromVercel !== '' && same(given, fromVercel);
}

export function unauthorized() {
  return Response.json({ error: 'Wrong password' }, { status: 401 });
}

// Admin only: streams one private file so the admin page can open, print or download it.
import { get } from '@vercel/blob';
import { isAdmin, unauthorized } from './_auth.js';

export async function GET(request) {
  if (!isAdmin(request)) return unauthorized();

  const url = new URL(request.url).searchParams.get('url');
  if (!url || !/^https:\/\/[a-z0-9-]+\.([a-z]+\.)?blob\.vercel-storage\.com\/jobs\//i.test(url)) {
    return Response.json({ error: 'Bad file url' }, { status: 400 });
  }

  const res = await get(url, { access: 'private' });
  if (!res || res.statusCode !== 200) {
    return Response.json({ error: 'File not found' }, { status: 404 });
  }

  return new Response(res.stream, {
    headers: {
      'content-type': res.blob.contentType || 'application/octet-stream',
      'cache-control': 'private, no-store',
    },
  });
}

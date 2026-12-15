// Admin only: list print jobs (GET) and delete a finished job (DELETE).
import { list, get, del } from '@vercel/blob';
import { isAdmin, unauthorized } from './_auth.js';

async function listAll(prefix) {
  const blobs = [];
  let cursor;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return blobs;
}

const isMeta = (pathname) => pathname.split('/').pop().startsWith('_job');

export async function GET(request) {
  if (!isAdmin(request)) return unauthorized();

  const blobs = await listAll('jobs/');
  const jobs = new Map();

  for (const b of blobs) {
    const id = b.pathname.split('/')[1];
    if (!jobs.has(id)) jobs.set(id, { id, files: [], meta: null, metaUrl: null, uploadedAt: b.uploadedAt });
    const job = jobs.get(id);
    if (isMeta(b.pathname)) {
      job.metaUrl = b.url;
    } else {
      job.files.push({
        url: b.url,
        name: b.pathname.split('/').pop(),
        size: b.size,
        uploadedAt: b.uploadedAt,
      });
    }
    if (new Date(b.uploadedAt) > new Date(job.uploadedAt)) job.uploadedAt = b.uploadedAt;
  }

  // Read each job's details (name, copies, colour, notes...)
  await Promise.all(
    [...jobs.values()].map(async (job) => {
      if (!job.metaUrl) return;
      try {
        const res = await get(job.metaUrl, { access: 'private' });
        if (res && res.statusCode === 200) job.meta = await new Response(res.stream).json();
      } catch {
        /* metadata missing or unreadable: still show the files */
      }
      // Use the customer's original file names when we have them
      if (job.meta && Array.isArray(job.meta.files)) {
        for (const f of job.files) {
          const match = job.meta.files.find((m) => m.storedName === f.name);
          if (match) f.originalName = match.name;
        }
      }
      delete job.metaUrl;
    })
  );

  const out = [...jobs.values()]
    .filter((j) => j.files.length > 0 || j.meta)
    .sort((a, b) => new Date(b.meta?.createdAt || b.uploadedAt) - new Date(a.meta?.createdAt || a.uploadedAt));

  return Response.json({ jobs: out });
}

export async function DELETE(request) {
  if (!isAdmin(request)) return unauthorized();
  const { jobId } = await request.json().catch(() => ({}));
  if (!jobId || !/^[A-Za-z0-9-]{6,40}$/.test(jobId)) {
    return Response.json({ error: 'Bad job id' }, { status: 400 });
  }
  const blobs = await listAll(`jobs/${jobId}/`);
  if (blobs.length) await del(blobs.map((b) => b.url));
  return Response.json({ deleted: blobs.length });
}

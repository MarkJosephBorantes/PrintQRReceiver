// Issues short-lived upload tokens so the browser can send files straight to Vercel Blob.
// (Going direct avoids Vercel's 4.5 MB request limit on serverless functions.)
import { handleUpload } from '@vercel/blob/client';

const MAX_MB = Number(process.env.MAX_FILE_MB) || 50;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Bad request' }, { status: 400 });
  }

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        // Only allow uploads into jobs/<jobId>/<filename>
        if (!/^jobs\/[A-Za-z0-9-]{6,40}\/[^/]{1,200}$/.test(pathname)) {
          throw new Error('Invalid upload path');
        }
        return {
          maximumSizeInBytes: MAX_MB * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });
    return Response.json(result);
  } catch (err) {
    return Response.json({ error: err.message || 'Upload failed' }, { status: 400 });
  }
}

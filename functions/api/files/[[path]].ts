// functions/api/files/[[path]].ts
// Serve files from R2 bucket
import { Env } from '../../_helpers';

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  // params.path is an array of path segments from [[path]]
  const pathSegments = Array.isArray(params.path) ? params.path : [params.path];
  const key = pathSegments.join('/');

  if (!key) {
    return new Response('Not found', { status: 404 });
  }

  const object = await env.STORAGE.get(key);

  if (!object) {
    return new Response('File not found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');

  return new Response(object.body, { headers });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, env }) => {
  const pathSegments = Array.isArray(params.path) ? params.path : [params.path];
  const key = pathSegments.join('/');

  await env.STORAGE.delete(key);

  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' }
  });
};

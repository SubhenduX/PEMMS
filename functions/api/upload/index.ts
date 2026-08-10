// functions/api/upload/index.ts
// R2 file upload endpoint — handles multipart form data
import { Env, json, err, generateId } from '../../_helpers';

const ALLOWED_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'application/pdf', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const contentType = request.headers.get('content-type') || '';

  if (!contentType.includes('multipart/form-data')) {
    return err('Request must be multipart/form-data');
  }

  const formData = await request.formData();
  const file = formData.get('file') as File | null;
  const folder = (formData.get('folder') as string) || 'uploads';

  if (!file) return err('No file provided');
  if (file.size > MAX_FILE_SIZE) return err('File too large (max 10 MB)');
  if (!ALLOWED_TYPES.includes(file.type)) return err('File type not allowed');

  // Sanitize filename
  const originalName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const ext = originalName.split('.').pop() || 'bin';
  const key = `${folder}/${generateId('f')}.${ext}`;

  const arrayBuffer = await file.arrayBuffer();

  await env.STORAGE.put(key, arrayBuffer, {
    httpMetadata: {
      contentType: file.type,
    },
    customMetadata: {
      originalName: file.name,
      uploadedAt: new Date().toISOString(),
    },
  });

  return json({
    success: true,
    key,
    url: `/api/files/${key}`,
    fileName: file.name,
    size: file.size,
    contentType: file.type,
  }, 201);
};


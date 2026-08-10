// functions/api/users/index.ts
import { Env, json, err, parseBody, generateId, now, logAudit } from '../../_helpers';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const users = await env.DB
    .prepare('SELECT id, name, email, role, department, shift, avatar, created_at FROM users WHERE deleted_at IS NULL ORDER BY name ASC')
    .all();
  return json(users.results);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const { name, email, role, department, shift, password, avatar } = body;

  if (!name || !email || !password) return err('name, email and password are required');

  const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
  if (existing) return err('Email already exists', 409);

  const id = generateId('usr');
  await env.DB.prepare(
    'INSERT INTO users (id, name, email, role, department, shift, password_hash, avatar, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)'
  ).bind(id, name, email, role || 'TECHNICIAN', department || '', shift || 'Shift A', password, avatar || null, now(), now()).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'CREATE_USER', 'Users', `Created user: ${name} (${email})`);

  return json({ success: true, id }, 201);
};


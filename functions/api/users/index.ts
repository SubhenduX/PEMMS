// functions/api/users/index.ts
import { Env, json, err, parseBody, generateId, now, logAudit } from '../../_helpers';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const users = await env.DB
    .prepare('SELECT * FROM users WHERE deleted_at IS NULL ORDER BY name ASC')
    .all();
  const safeUsers = users.results.map((u: any) => {
    const { password_hash: _ph, deleted_at: _da, ...rest } = u;
    return {
      ...rest,
      approved: u.approved !== undefined && u.approved !== null ? Boolean(Number(u.approved)) : true,
    };
  });
  return json(safeUsers);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const { name, email, role, department, shift, password, avatar, approved } = body;

  if (!name || !email || !password) return err('name, email and password are required');

  const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
  if (existing) return err('Email already exists', 409);

  const isApprovedVal = approved !== undefined && approved !== null ? (approved ? 1 : 0) : 0;
  const id = generateId('usr');

  try {
    await env.DB.prepare(
      'INSERT INTO users (id, name, email, role, department, shift, password_hash, avatar, approved, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)'
    ).bind(id, name, email, role || 'TECHNICIAN', department || '', shift || 'Shift A', password, avatar || null, isApprovedVal, now(), now()).run();
  } catch {
    // Fallback if approved column does not exist on table yet
    await env.DB.prepare(
      'INSERT INTO users (id, name, email, role, department, shift, password_hash, avatar, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)'
    ).bind(id, name, email, role || 'TECHNICIAN', department || '', shift || 'Shift A', password, avatar || null, now(), now()).run();
  }

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'CREATE_USER', 'Users', `Created user: ${name} (${email})`);

  return json({ success: true, id }, 201);
};


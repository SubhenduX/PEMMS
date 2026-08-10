// functions/api/users/[id].ts
import { Env, json, err, parseBody, now, logAudit } from '../../_helpers';

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const user = await env.DB
    .prepare('SELECT id, name, email, role, department, shift, avatar, created_at FROM users WHERE id = ? AND deleted_at IS NULL')
    .bind(params.id)
    .first();
  if (!user) return err('User not found', 404);
  return json(user);
};

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const { name, email, role, department, shift, avatar, password, approved } = body;

  const current = await env.DB.prepare('SELECT * FROM users WHERE id = ? AND deleted_at IS NULL').bind(params.id).first<any>();
  if (!current) return err('User not found', 404);

  const newPwd = password && password.trim() !== '' ? password : current.password_hash;
  const isApprovedVal = approved !== undefined && approved !== null ? (approved ? 1 : 0) : (current.approved ?? 1);

  try {
    await env.DB.prepare(
      'UPDATE users SET name=?, email=?, role=?, department=?, shift=?, avatar=?, password_hash=?, approved=?, updated_at=? WHERE id=?'
    ).bind(name ?? current.name, email ?? current.email, role ?? current.role, department ?? current.department, shift ?? current.shift, avatar ?? current.avatar, newPwd, isApprovedVal, now(), params.id).run();
  } catch {
    await env.DB.prepare(
      'UPDATE users SET name=?, email=?, role=?, department=?, shift=?, avatar=?, password_hash=?, updated_at=? WHERE id=?'
    ).bind(name ?? current.name, email ?? current.email, role ?? current.role, department ?? current.department, shift ?? current.shift, avatar ?? current.avatar, newPwd, now(), params.id).run();
  }

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_USER', 'Users', `Updated user: ${name ?? current.name}`);

  return json({ success: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(params.id).first<any>();
  if (!user) return err('User not found', 404);

  await env.DB.prepare('UPDATE users SET deleted_at=? WHERE id=?').bind(now(), params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_USER', 'Users', `Deleted user: ${user.name}`);

  return json({ success: true });
};

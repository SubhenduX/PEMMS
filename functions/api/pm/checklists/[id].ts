// functions/api/pm/checklists/[id].ts
import { Env, json, err, parseBody, now, logAudit } from '../../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const current = await env.DB.prepare('SELECT * FROM pm_master_checklists WHERE id = ?').bind(params.id).first<any>();
  if (!current) return err('Checklist not found', 404);

  const { title = current.title, category = current.category, frequency = current.frequency, items } = body;
  const itemsJson = items ? JSON.stringify(items) : current.items_json;

  await env.DB.prepare('UPDATE pm_master_checklists SET title=?, category=?, frequency=?, items_json=? WHERE id=?')
    .bind(title, category, frequency, itemsJson, params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'PLANT_ENGINEER';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_PM_CHECKLIST', 'PM', `Updated PM checklist: ${title}`);

  return json({ success: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  await env.DB.prepare('DELETE FROM pm_master_checklists WHERE id = ?').bind(params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_PM_CHECKLIST', 'PM', `Deleted PM checklist: ${params.id}`);

  return json({ success: true });
};

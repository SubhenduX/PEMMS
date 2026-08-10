// functions/api/pm/schedules/[id].ts
import { Env, json, err, parseBody, now, logAudit } from '../../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const s = await env.DB.prepare('SELECT * FROM pm_schedules WHERE id = ?').bind(params.id).first<any>();
  if (!s) return err('PM Schedule not found', 404);
  return json({ ...s, checklist: tryParse(s.checklist_json, []), checklist_json: undefined });
};

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const current = await env.DB.prepare('SELECT * FROM pm_schedules WHERE id = ?').bind(params.id).first<any>();
  if (!current) return err('PM Schedule not found', 404);

  const {
    title = current.title, frequency = current.frequency, intervalValue = current.interval_value,
    intervalUnit = current.interval_unit, nextDueAt = current.next_due_at, nextDueHmr = current.next_due_hmr,
    lastExecutedAt = current.last_executed_at, lastExecutedHmr = current.last_executed_hmr,
    assignedEngineer = current.assigned_engineer, checklist, estimatedDurationHours = current.estimated_duration_hours,
    status = current.status
  } = body;

  const checklistJson = checklist ? JSON.stringify(checklist) : current.checklist_json;

  await env.DB.prepare(
    `UPDATE pm_schedules SET title=?, frequency=?, interval_value=?, interval_unit=?, next_due_at=?, next_due_hmr=?,
     last_executed_at=?, last_executed_hmr=?, assigned_engineer=?, checklist_json=?, estimated_duration_hours=?, status=?, updated_at=? WHERE id=?`
  ).bind(title, frequency, intervalValue, intervalUnit, nextDueAt, nextDueHmr, lastExecutedAt,
         lastExecutedHmr, assignedEngineer, checklistJson, estimatedDurationHours, status, now(), params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'PLANT_ENGINEER';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_PM_SCHEDULE', 'PM', `Updated ${current.code}: ${title}`);

  return json({ success: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const s = await env.DB.prepare('SELECT * FROM pm_schedules WHERE id = ?').bind(params.id).first<any>();
  if (!s) return err('PM Schedule not found', 404);

  await env.DB.prepare('DELETE FROM pm_schedules WHERE id = ?').bind(params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_PM_SCHEDULE', 'PM', `Deleted PM schedule: ${s.code}`);

  return json({ success: true });
};

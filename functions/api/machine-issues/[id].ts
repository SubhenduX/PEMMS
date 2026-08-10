// functions/api/machine-issues/[id].ts
import { Env, json, err, parseBody, now, logAudit } from '../../_helpers';

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const current = await env.DB.prepare('SELECT * FROM machine_issues WHERE id = ?').bind(params.id).first<any>();
  if (!current) return err('Machine issue not found', 404);

  const {
    status = current.status, description = current.description,
    severity = current.severity, tagType = current.tag_type,
    resolvedRefId = current.resolved_ref_id, resolvedAt = current.resolved_at,
    resolutionNotes = current.resolution_notes
  } = body;

  await env.DB.prepare(
    `UPDATE machine_issues SET status=?, description=?, severity=?, tag_type=?,
     resolved_ref_id=?, resolved_at=?, resolution_notes=?, updated_at=? WHERE id=?`
  ).bind(status, description, severity, tagType, resolvedRefId, resolvedAt, resolutionNotes, now(), params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'TECHNICIAN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_MACHINE_ISSUE', 'Machine Issues', `Updated ${current.code} → ${status}`);

  return json({ success: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const issue = await env.DB.prepare('SELECT * FROM machine_issues WHERE id = ?').bind(params.id).first<any>();
  if (!issue) return err('Machine issue not found', 404);

  await env.DB.prepare('DELETE FROM machine_issues WHERE id = ?').bind(params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_MACHINE_ISSUE', 'Machine Issues', `Deleted ${issue.code}`);

  return json({ success: true });
};

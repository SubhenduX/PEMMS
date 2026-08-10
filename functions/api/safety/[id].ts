// functions/api/safety/[id].ts
import { Env, json, err, parseBody, now, logAudit } from '../../_helpers';

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const current = await env.DB.prepare('SELECT * FROM safety_issues WHERE id = ?').bind(params.id).first<any>();
  if (!current) return err('Safety issue not found', 404);

  const {
    status = current.status, description = current.description,
    location = current.location, type = current.type,
    immediateActionTaken = current.immediate_action_taken,
    lotoRequired = current.loto_required
  } = body;

  await env.DB.prepare(
    'UPDATE safety_issues SET status=?, description=?, location=?, type=?, immediate_action_taken=?, loto_required=?, updated_at=? WHERE id=?'
  ).bind(status, description, location, type, immediateActionTaken, lotoRequired ? 1 : 0, now(), params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'TECHNICIAN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_SAFETY_ISSUE', 'Safety', `Updated ${current.code} → ${status}`);

  return json({ success: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const issue = await env.DB.prepare('SELECT * FROM safety_issues WHERE id = ?').bind(params.id).first<any>();
  if (!issue) return err('Safety issue not found', 404);

  await env.DB.prepare('DELETE FROM safety_issues WHERE id = ?').bind(params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_SAFETY_ISSUE', 'Safety', `Deleted ${issue.code}`);

  return json({ success: true });
};

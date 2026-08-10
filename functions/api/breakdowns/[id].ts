// functions/api/breakdowns/[id].ts
import { Env, json, err, parseBody, generateId, now, logAudit } from '../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const b = await env.DB
    .prepare('SELECT * FROM breakdowns WHERE id = ? AND deleted_at IS NULL')
    .bind(params.id)
    .first<any>();
  if (!b) return err('Breakdown not found', 404);

  const parts = await env.DB.prepare('SELECT * FROM breakdown_parts WHERE breakdown_id = ?').bind(params.id).all();
  const photos = await env.DB.prepare('SELECT * FROM breakdown_photos WHERE breakdown_id = ?').bind(params.id).all();

  return json({
    ...b,
    partsUsed: (parts.results as any[]).map(p => ({
      partId: p.part_id, partNumber: p.part_number, partName: p.part_name, quantity: p.quantity, unitCost: p.unit_cost
    })),
    photos: photos.results,
    aiDiagnostics: tryParse(b.ai_diagnostics_json, {}),
    ai_diagnostics_json: undefined,
  });
};

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const current = await env.DB.prepare('SELECT * FROM breakdowns WHERE id = ? AND deleted_at IS NULL').bind(params.id).first<any>();
  if (!current) return err('Breakdown not found', 404);

  const {
    assignedTo = current.assigned_to,
    status = current.status,
    priority = current.priority,
    failureMode = current.failure_mode,
    failureDescription = current.failure_description,
    rootCause = current.root_cause,
    actionTaken = current.action_taken,
    downtimeStart = current.downtime_start,
    downtimeEnd = current.downtime_end,
    durationHours = current.duration_hours,
    partsUsed, photos, aiDiagnostics
  } = body;

  const aiJson = aiDiagnostics ? JSON.stringify(aiDiagnostics) : current.ai_diagnostics_json;

  await env.DB.prepare(
    `UPDATE breakdowns SET assigned_to=?, status=?, priority=?, failure_mode=?, failure_description=?,
     root_cause=?, action_taken=?, downtime_start=?, downtime_end=?, duration_hours=?, ai_diagnostics_json=?, updated_at=? WHERE id=?`
  ).bind(assignedTo, status, priority, failureMode, failureDescription, rootCause, actionTaken,
    downtimeStart, downtimeEnd, durationHours, aiJson, now(), params.id).run();

  // Update parts if provided
  if (partsUsed !== undefined) {
    await env.DB.prepare('DELETE FROM breakdown_parts WHERE breakdown_id = ?').bind(params.id).run();
    for (const part of partsUsed) {
      const pid = generateId('bp');
      await env.DB.prepare(
        'INSERT INTO breakdown_parts (id, breakdown_id, part_id, part_number, part_name, quantity, unit_cost) VALUES (?,?,?,?,?,?,?)'
      ).bind(pid, params.id, part.partId || null, part.partNumber, part.partName, part.quantity, part.unitCost).run();
    }
  }

  // Update photos if provided
  if (photos !== undefined) {
    await env.DB.prepare('DELETE FROM breakdown_photos WHERE breakdown_id = ?').bind(params.id).run();
    for (const photo of photos) {
      const phId = generateId('bph');
      await env.DB.prepare(
        'INSERT INTO breakdown_photos (id, breakdown_id, url, file_name, tag, uploaded_at) VALUES (?,?,?,?,?,?)'
      ).bind(phId, params.id, photo.url, photo.fileName || photo.file_name || '', photo.tag || 'PHOTO', photo.uploadedAt || photo.uploaded_at || now()).run();
    }
  }

  // When COMPLETED/CLOSED, update machine status back to RUNNING
  if (status === 'COMPLETED' || status === 'CLOSED') {
    await env.DB.prepare('UPDATE machines SET status=?, updated_at=? WHERE id=?').bind('RUNNING', now(), current.machine_id).run();
  }

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'TECHNICIAN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_BREAKDOWN', 'Breakdowns', `Updated ${current.code} → Status: ${status}`);

  return json({ success: true });
};


export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const b = await env.DB.prepare('SELECT * FROM breakdowns WHERE id = ? AND deleted_at IS NULL').bind(params.id).first<any>();
  if (!b) return err('Breakdown not found', 404);

  await env.DB.prepare('UPDATE breakdowns SET deleted_at=? WHERE id=?').bind(now(), params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_BREAKDOWN', 'Breakdowns', `Deleted breakdown: ${b.code}`);

  return json({ success: true });
};

// functions/api/pm/executions/[id].ts
import { Env, json, err, parseBody, generateId, now, logAudit } from '../../../_helpers';


function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const e = await env.DB.prepare('SELECT * FROM pm_executions WHERE id = ?').bind(params.id).first<any>();
  if (!e) return err('PM Execution not found', 404);

  const photos = await env.DB.prepare('SELECT * FROM pm_execution_photos WHERE execution_id = ?').bind(params.id).all();

  return json({
    ...e,
    checklistResults: tryParse(e.checklist_results_json, {}),
    checklistTasks: tryParse(e.checklist_tasks_json, []),
    partsUsed: tryParse(e.parts_used_json, []),
    photos: photos.results,
    checklist_results_json: undefined,
    checklist_tasks_json: undefined,
    parts_used_json: undefined,
  });
};

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const current = await env.DB.prepare('SELECT * FROM pm_executions WHERE id = ?').bind(params.id).first<any>();
  if (!current) return err('PM Execution not found', 404);

  const {
    checklistResults, checklistTasks, partsUsed, photos,
    remarks = current.remarks,
    generalRemarks = current.general_remarks,
    technicianRemarks = current.technician_remarks,
    technicianName = current.technician_name,
    assignedTo = current.assigned_to,
    isDraft = current.is_draft,
    status = current.status,
    startedAt = current.started_at,
    completedAt = current.completed_at,
    durationHours = current.duration_hours
  } = body;

  await env.DB.prepare(
    `UPDATE pm_executions SET checklist_results_json=?, checklist_tasks_json=?, parts_used_json=?,
     remarks=?, general_remarks=?, technician_remarks=?, technician_name=?, assigned_to=?,
     is_draft=?, status=?, started_at=?, completed_at=?, duration_hours=? WHERE id=?`
  ).bind(
    checklistResults ? JSON.stringify(checklistResults) : current.checklist_results_json,
    checklistTasks ? JSON.stringify(checklistTasks) : current.checklist_tasks_json,
    partsUsed ? JSON.stringify(partsUsed) : current.parts_used_json,
    remarks, generalRemarks, technicianRemarks, technicianName, assignedTo,
    isDraft ? 1 : 0, status, startedAt, completedAt, durationHours, params.id
  ).run();

  // Sync photos if provided
  if (photos !== undefined) {
    await env.DB.prepare('DELETE FROM pm_execution_photos WHERE execution_id = ?').bind(params.id).run();
    for (const photo of photos) {
      const phId = generateId('pph');
      await env.DB.prepare(
        'INSERT INTO pm_execution_photos (id, execution_id, url, file_name, tag, uploaded_at) VALUES (?,?,?,?,?,?)'
      ).bind(phId, params.id, photo.url, photo.fileName || photo.file_name || '', photo.tag || 'PHOTO', photo.uploadedAt || photo.uploaded_at || now()).run();
    }
  }

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'TECHNICIAN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_PM_EXECUTION', 'PM', `Updated PM execution: ${current.code}`);

  return json({ success: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const current = await env.DB.prepare('SELECT * FROM pm_executions WHERE id = ?').bind(params.id).first<any>();
  if (!current) return err('PM execution not found', 404);

  await env.DB.prepare('DELETE FROM pm_execution_photos WHERE execution_id = ?').bind(params.id).run();
  await env.DB.prepare('DELETE FROM pm_executions WHERE id = ?').bind(params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'TECHNICIAN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_PM_EXECUTION', 'PM', `Deleted PM execution: ${current.code}`);

  return json({ success: true });
};



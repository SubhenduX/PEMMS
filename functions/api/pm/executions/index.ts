// functions/api/pm/executions/index.ts
import { Env, json, err, parseBody, generateId, now, nextCode, logAudit } from '../../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

function mapExecution(e: any) {
  return {
    ...e,
    checklistResults: tryParse(e.checklist_results_json, {}),
    checklistTasks: tryParse(e.checklist_tasks_json, []),
    partsUsed: tryParse(e.parts_used_json, []),
    checklist_results_json: undefined,
    checklist_tasks_json: undefined,
    parts_used_json: undefined,
  };
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const scheduleId = url.searchParams.get('scheduleId');
  const machineId = url.searchParams.get('machineId');

  let query = 'SELECT * FROM pm_executions WHERE 1=1';
  const binds: any[] = [];
  if (scheduleId) { query += ' AND schedule_id = ?'; binds.push(scheduleId); }
  if (machineId) { query += ' AND machine_id = ?'; binds.push(machineId); }
  query += ' ORDER BY executed_at DESC LIMIT 200';

  const execs = await env.DB.prepare(query).bind(...binds).all();

  // Attach photos
  const photos = await env.DB.prepare('SELECT * FROM pm_execution_photos ORDER BY uploaded_at DESC').all();
  const photosMap: Record<string, any[]> = {};
  for (const p of photos.results as any[]) {
    if (!photosMap[p.execution_id]) photosMap[p.execution_id] = [];
    photosMap[p.execution_id].push(p);
  }

  return json((execs.results as any[]).map(e => ({ ...mapExecution(e), photos: photosMap[e.id] || [] })));
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const {
    scheduleId, scheduleTitle, machineId, machineCode, machineName,
    executedAt, startedAt, completedAt, executedHmr = 0, technicianName,
    executedBy, assignedTo, downtimeStart, downtimeEnd, durationHours = 0,
    checklistResults = {}, checklistTasks = [], partsUsed = [], photos = [],
    remarks = '', generalRemarks, technicianRemarks, isDraft = false,
    status = 'COMPLETED', nextDueUpdatedDate, nextDueUpdatedHmr
  } = body;

  if (!scheduleId || !machineId || !nextDueUpdatedDate) {
    return err('scheduleId, machineId and nextDueUpdatedDate are required');
  }

  const id = generateId('pme');
  const code = await nextCode(env.DB, 'pm_executions', 'code', 'PM-EXE');

  await env.DB.prepare(
    `INSERT INTO pm_executions (id, code, schedule_id, schedule_title, machine_id, machine_code, machine_name,
     executed_at, started_at, completed_at, executed_hmr, technician_name, executed_by, assigned_to,
     downtime_start, downtime_end, duration_hours, checklist_results_json, checklist_tasks_json, parts_used_json,
     remarks, general_remarks, technician_remarks, is_draft, status, next_due_updated_date, next_due_updated_hmr, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    id, code, scheduleId, scheduleTitle || '', machineId, machineCode || '', machineName || '',
    executedAt || now(), startedAt || null, completedAt || null, executedHmr,
    technicianName || '', executedBy || null, assignedTo || null,
    downtimeStart || executedAt || now(), downtimeEnd || now(), durationHours,
    JSON.stringify(checklistResults), JSON.stringify(checklistTasks), JSON.stringify(partsUsed),
    remarks, generalRemarks || null, technicianRemarks || null,
    isDraft ? 1 : 0, status, nextDueUpdatedDate, nextDueUpdatedHmr || null, now()
  ).run();

  // Insert photos
  for (const photo of photos) {
    const phId = generateId('pph');
    await env.DB.prepare(
      'INSERT INTO pm_execution_photos (id, execution_id, url, file_name, tag, uploaded_at) VALUES (?,?,?,?,?,?)'
    ).bind(phId, id, photo.url, photo.fileName || photo.file_name || '', photo.tag || 'PHOTO', photo.uploadedAt || photo.uploaded_at || now()).run();
  }

  // Update PM schedule: last executed + next due
  await env.DB.prepare(
    'UPDATE pm_schedules SET last_executed_at=?, last_executed_hmr=?, next_due_at=?, next_due_hmr=?, status=?, updated_at=? WHERE id=?'
  ).bind(executedAt || now(), executedHmr, nextDueUpdatedDate, nextDueUpdatedHmr || null, 'SCHEDULED', now(), scheduleId).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'TECHNICIAN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'EXECUTE_PM', 'PM', `PM Execution ${code} recorded for ${machineCode}`);

  return json({ success: true, id, code }, 201);
};

// functions/api/pm/schedules/index.ts
import { Env, json, err, parseBody, generateId, now, nextCode, logAudit } from '../../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const machineId = url.searchParams.get('machineId');
  const status = url.searchParams.get('status');

  let query = 'SELECT * FROM pm_schedules WHERE 1=1';
  const binds: any[] = [];
  if (machineId) { query += ' AND machine_id = ?'; binds.push(machineId); }
  if (status) { query += ' AND status = ?'; binds.push(status); }
  query += ' ORDER BY next_due_at ASC';

  const schedules = await env.DB.prepare(query).bind(...binds).all();
  const result = (schedules.results as any[]).map(s => ({
    ...s,
    checklist: tryParse(s.checklist_json, []),
    checklist_json: undefined,
  }));
  return json(result);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const {
    machineId, machineCode, machineName, title, frequency = 'MONTHLY',
    intervalValue = 30, intervalUnit = 'DAYS', nextDueAt, nextDueHmr,
    assignedEngineer, checklist = [], masterChecklistId,
    estimatedDurationHours = 4, status = 'SCHEDULED'
  } = body;

  if (!machineId || !title || !nextDueAt || !assignedEngineer) {
    return err('machineId, title, nextDueAt and assignedEngineer are required');
  }

  const id = generateId('pms');
  const code = await nextCode(env.DB, 'pm_schedules', 'code', 'PM-SCH');

  await env.DB.prepare(
    `INSERT INTO pm_schedules (id, code, machine_id, machine_code, machine_name, title, frequency, interval_value, interval_unit,
     next_due_at, next_due_hmr, assigned_engineer, checklist_json, master_checklist_id, estimated_duration_hours, status, created_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    id, code, machineId, machineCode || '', machineName || '', title, frequency,
    intervalValue, intervalUnit, nextDueAt, nextDueHmr || null, assignedEngineer,
    JSON.stringify(checklist), masterChecklistId || null, estimatedDurationHours, status, now(), now()
  ).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'PLANT_ENGINEER';
  await logAudit(env.DB, actorId, actorName, actorRole, 'CREATE_PM_SCHEDULE', 'PM', `Created ${code}: ${title} for ${machineCode}`);

  return json({ success: true, id, code }, 201);
};


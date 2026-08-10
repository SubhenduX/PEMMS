// functions/api/daily-logs/index.ts
import { Env, json, err, parseBody, generateId, now, logAudit } from '../../_helpers';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const machineId = url.searchParams.get('machineId');
  const date = url.searchParams.get('date');

  let query = 'SELECT * FROM daily_logs WHERE 1=1';
  const binds: any[] = [];
  if (machineId) { query += ' AND machine_id = ?'; binds.push(machineId); }
  if (date) { query += ' AND date = ?'; binds.push(date); }
  query += ' ORDER BY logged_at DESC LIMIT 200';

  const logs = await env.DB.prepare(query).bind(...binds).all();
  const result = (logs.results as any[]).map(l => ({
    ...l,
    parameterChecks: tryParse(l.parameter_checks_json, []),
    parameter_checks_json: undefined,
  }));
  return json(result);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const {
    machineId, machineCode, machineName, date, shift, operatorName,
    machineStatus, hmrValue, parameterChecks = [], anomaliesReported,
    remarks, linkedBreakdownId, linkedBreakdownCode, linkedPmTaskId, linkedPmTaskCode
  } = body;

  if (!machineId || !date || !shift || !remarks) {
    return err('machineId, date, shift and remarks are required');
  }

  const id = generateId('dl');
  await env.DB.prepare(
    `INSERT INTO daily_logs (id, machine_id, machine_code, machine_name, date, shift, operator_name, machine_status, hmr_value,
     parameter_checks_json, anomalies_reported, remarks, linked_breakdown_id, linked_breakdown_code, linked_pm_task_id, linked_pm_task_code, logged_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    id, machineId, machineCode || '', machineName || '', date, shift, operatorName || '',
    machineStatus || null, hmrValue || null, JSON.stringify(parameterChecks),
    anomaliesReported || null, remarks, linkedBreakdownId || null, linkedBreakdownCode || null,
    linkedPmTaskId || null, linkedPmTaskCode || null, now()
  ).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'OPERATOR';
  await logAudit(env.DB, actorId, actorName, actorRole, 'CREATE_DAILY_LOG', 'Daily Logs', `Daily log for ${machineCode} on ${date} ${shift}`);

  return json({ success: true, id }, 201);
};

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}


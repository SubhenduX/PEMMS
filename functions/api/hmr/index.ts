// functions/api/hmr/index.ts
import { Env, json, err, parseBody, generateId, now, today, logAudit } from '../../_helpers';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const machineId = url.searchParams.get('machineId');

  let query = 'SELECT * FROM hmr_logs';
  const binds: any[] = [];
  if (machineId) {
    query += ' WHERE machine_id = ?';
    binds.push(machineId);
  }
  query += ' ORDER BY logged_at DESC LIMIT 200';

  const logs = await env.DB.prepare(query).bind(...binds).all();
  return json(logs.results);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const { machineId, machineCode, machineName, previousHmr, currentHmr, loggedBy, shift, notes } = body;

  if (!machineId || currentHmr === undefined || currentHmr === null) {
    return err('machineId and currentHmr are required');
  }

  if (currentHmr < previousHmr) return err('Current HMR cannot be less than previous HMR');

  const operatingHours = Number((currentHmr - (previousHmr || 0)).toFixed(1));
  const id = generateId('hmr');

  // Update machine running_hmr and last_hmr_update
  await env.DB.prepare('UPDATE machines SET running_hmr=?, last_hmr_update=?, updated_at=? WHERE id=?')
    .bind(currentHmr, today(), now(), machineId).run();

  await env.DB.prepare(
    `INSERT INTO hmr_logs (id, machine_id, machine_code, machine_name, previous_hmr, current_hmr, operating_hours, logged_by, logged_at, shift, notes)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(id, machineId, machineCode || '', machineName || '', previousHmr || 0, currentHmr, operatingHours, loggedBy || '', now(), shift || 'Shift A', notes || null).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'OPERATOR';
  await logAudit(env.DB, actorId, actorName, actorRole, 'LOG_HMR', 'HMR', `HMR logged: ${machineCode} → ${currentHmr} hrs (Δ${operatingHours} hrs)`);

  return json({ success: true, id, operatingHours }, 201);
};


// functions/api/daily-logs/[id].ts
import { Env, json, err, parseBody, now, logAudit } from '../../_helpers';

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const log = await env.DB.prepare('SELECT * FROM daily_logs WHERE id = ?').bind(params.id).first<any>();
  if (!log) return err('Daily log not found', 404);

  const {
    machineStatus = log.machine_status, hmrValue = log.hmr_value,
    parameterChecks, anomaliesReported = log.anomalies_reported,
    remarks = log.remarks, machineStatus: _ms, ...rest
  } = body;

  await env.DB.prepare(
    `UPDATE daily_logs SET machine_status=?, hmr_value=?, parameter_checks_json=?, anomalies_reported=?, remarks=? WHERE id=?`
  ).bind(
    machineStatus, hmrValue,
    parameterChecks ? JSON.stringify(parameterChecks) : log.parameter_checks_json,
    anomaliesReported, remarks, params.id
  ).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'OPERATOR';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_DAILY_LOG', 'Daily Logs', `Updated daily log: ${params.id}`);

  return json({ success: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const log = await env.DB.prepare('SELECT * FROM daily_logs WHERE id = ?').bind(params.id).first<any>();
  if (!log) return err('Daily log not found', 404);

  await env.DB.prepare('DELETE FROM daily_logs WHERE id = ?').bind(params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_DAILY_LOG', 'Daily Logs', `Deleted daily log: ${params.id}`);

  return json({ success: true });
};

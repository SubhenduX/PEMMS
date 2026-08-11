// functions/api/hmr/[id].ts
import { Env, json, err, parseBody, now, logAudit } from '../../_helpers';

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const { currentHmr, shift, notes } = body;

  const current = await env.DB.prepare('SELECT * FROM hmr_logs WHERE id = ?').bind(params.id).first<any>();
  if (!current) return err('HMR log entry not found', 404);

  const prev = current.previous_hmr || 0;
  const newHmr = currentHmr !== undefined ? Number(currentHmr) : current.current_hmr;
  const operatingHours = Number((newHmr - prev).toFixed(1));

  await env.DB.prepare(
    'UPDATE hmr_logs SET current_hmr=?, operating_hours=?, shift=?, notes=? WHERE id=?'
  ).bind(newHmr, operatingHours, shift || current.shift, notes ?? current.notes, params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'OPERATOR';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_HMR', 'HMR', `Updated HMR log ${current.machine_code} to ${newHmr} hrs`);

  return json({ success: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const current = await env.DB.prepare('SELECT * FROM hmr_logs WHERE id = ?').bind(params.id).first<any>();
  if (!current) return err('HMR log entry not found', 404);

  await env.DB.prepare('DELETE FROM hmr_logs WHERE id = ?').bind(params.id).run();

  // Recalculate machine running_hmr
  const latestLog = await env.DB.prepare(
    'SELECT current_hmr, logged_at FROM hmr_logs WHERE machine_id = ? ORDER BY logged_at DESC LIMIT 1'
  ).bind(current.machine_id).first<any>();

  if (latestLog) {
    await env.DB.prepare(
      'UPDATE machines SET running_hmr=?, last_hmr_update=?, updated_at=? WHERE id=?'
    ).bind(latestLog.current_hmr, (latestLog.logged_at || now()).split('T')[0], now(), current.machine_id).run();
  } else {
    // If no logs left for this machine, set running_hmr to previous_hmr or 0
    await env.DB.prepare(
      'UPDATE machines SET running_hmr=?, updated_at=? WHERE id=?'
    ).bind(current.previous_hmr || 0, now(), current.machine_id).run();
  }

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'OPERATOR';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_HMR', 'HMR', `Deleted HMR log ${params.id} (${current.machine_code})`);

  return json({ success: true });
};


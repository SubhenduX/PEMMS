// functions/api/machines/[id].ts
import { Env, json, err, parseBody, now, today, logAudit } from '../../_helpers';

function tryParse(str: string | null, fallback: any): any {
  try { return str ? JSON.parse(str) : fallback; } catch { return fallback; }
}

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const machine = await env.DB
    .prepare('SELECT * FROM machines WHERE id = ? AND deleted_at IS NULL')
    .bind(params.id)
    .first<Record<string, any>>();

  if (!machine) return err('Machine not found', 404);

  const docs = await env.DB
    .prepare('SELECT * FROM machine_documents WHERE machine_id = ? ORDER BY uploaded_at DESC')
    .bind(params.id)
    .all();

  return json({
    ...machine,
    specs: tryParse(machine.specs_json, {}),
    documents: docs.results,
    specs_json: undefined,
  });
};

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const current = await env.DB
    .prepare('SELECT * FROM machines WHERE id = ? AND deleted_at IS NULL')
    .bind(params.id)
    .first<Record<string, any>>();

  if (!current) return err('Machine not found', 404);

  const {
    code = current.code, name = current.name, department = current.department,
    area = current.area, make = current.make, model = current.model,
    serialNumber = current.serial_number, installationDate = current.installation_date,
    criticality = current.criticality, status = current.status,
    runningHmr = current.running_hmr, lastHmrUpdate = current.last_hmr_update,
    photoUrl = current.photo_url, specs
  } = body;

  const specsJson = specs ? JSON.stringify(specs) : current.specs_json;

  await env.DB.prepare(
    `UPDATE machines SET code=?, name=?, department=?, area=?, make=?, model=?, serial_number=?, installation_date=?,
     criticality=?, status=?, running_hmr=?, last_hmr_update=?, photo_url=?, specs_json=?, updated_at=? WHERE id=?`
  ).bind(code, name, department, area, make, model, serialNumber, installationDate,
         criticality, status, runningHmr, lastHmrUpdate, photoUrl, specsJson, now(), params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_MACHINE', 'Machines', `Updated machine: ${code} - ${name}`);

  return json({ success: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const machine = await env.DB
    .prepare('SELECT * FROM machines WHERE id = ? AND deleted_at IS NULL')
    .bind(params.id)
    .first<Record<string, any>>();

  if (!machine) return err('Machine not found', 404);

  await env.DB.prepare('UPDATE machines SET deleted_at=? WHERE id=?').bind(now(), params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_MACHINE', 'Machines', `Deleted machine: ${machine.code}`);

  return json({ success: true });
};

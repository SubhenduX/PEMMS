// functions/api/spare-parts/[id].ts
import { Env, json, err, parseBody, now, logAudit } from '../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const p = await env.DB.prepare('SELECT * FROM spare_parts WHERE id = ? AND deleted_at IS NULL').bind(params.id).first<any>();
  if (!p) return err('Spare part not found', 404);
  return json({ ...p, compatibleMachines: tryParse(p.compatible_machines_json, []), compatible_machines_json: undefined });
};

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const current = await env.DB.prepare('SELECT * FROM spare_parts WHERE id = ? AND deleted_at IS NULL').bind(params.id).first<any>();
  if (!current) return err('Spare part not found', 404);

  const {
    partNumber = current.part_number, name = current.name, category = current.category,
    location = current.location, minStock = current.min_stock, currentStock = current.current_stock,
    unitCost = current.unit_cost, unitOfMeasure = current.unit_of_measure,
    compatibleMachines, supplier = current.supplier
  } = body;

  const compatJson = compatibleMachines ? JSON.stringify(compatibleMachines) : current.compatible_machines_json;

  await env.DB.prepare(
    `UPDATE spare_parts SET part_number=?, name=?, category=?, location=?, min_stock=?, current_stock=?,
     unit_cost=?, unit_of_measure=?, compatible_machines_json=?, supplier=?, updated_at=? WHERE id=?`
  ).bind(partNumber, name, category, location, minStock, currentStock, unitCost, unitOfMeasure, compatJson, supplier, now(), params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_SPARE_PART', 'Spare Parts', `Updated: ${partNumber} - ${name} (Stock: ${currentStock})`);

  return json({ success: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const p = await env.DB.prepare('SELECT * FROM spare_parts WHERE id = ? AND deleted_at IS NULL').bind(params.id).first<any>();
  if (!p) return err('Spare part not found', 404);

  await env.DB.prepare('UPDATE spare_parts SET deleted_at=? WHERE id=?').bind(now(), params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_SPARE_PART', 'Spare Parts', `Deleted: ${p.part_number} - ${p.name}`);

  return json({ success: true });
};

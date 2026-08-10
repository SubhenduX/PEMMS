// functions/api/spare-parts/index.ts
import { Env, json, err, parseBody, generateId, now, logAudit } from '../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const lowStock = url.searchParams.get('lowStock') === 'true';

  let query = 'SELECT * FROM spare_parts WHERE deleted_at IS NULL';
  if (lowStock) query += ' AND current_stock <= min_stock';
  query += ' ORDER BY name ASC';

  const parts = await env.DB.prepare(query).all();
  const result = (parts.results as any[]).map(p => ({
    ...p,
    compatibleMachines: tryParse(p.compatible_machines_json, []),
    compatible_machines_json: undefined,
  }));
  return json(result);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const {
    partNumber, name, category, location, minStock = 5, currentStock = 0,
    unitCost = 0, unitOfMeasure = 'PCS', compatibleMachines = [], supplier
  } = body;

  if (!partNumber || !name || !category || !location) {
    return err('partNumber, name, category and location are required');
  }

  const existing = await env.DB.prepare('SELECT id FROM spare_parts WHERE part_number = ? AND deleted_at IS NULL').bind(partNumber).first();
  if (existing) return err('Part number already exists', 409);

  const id = generateId('sp');
  await env.DB.prepare(
    `INSERT INTO spare_parts (id, part_number, name, category, location, min_stock, current_stock, unit_cost, unit_of_measure, compatible_machines_json, supplier, created_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(id, partNumber, name, category, location, minStock, currentStock, unitCost, unitOfMeasure, JSON.stringify(compatibleMachines), supplier || null, now(), now()).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'CREATE_SPARE_PART', 'Spare Parts', `Added spare part: ${partNumber} - ${name}`);

  return json({ success: true, id }, 201);
};


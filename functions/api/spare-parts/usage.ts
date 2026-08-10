// functions/api/spare-parts/usage.ts
import { Env, json, err, parseBody, generateId, now, logAudit } from '../../_helpers';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const partId = url.searchParams.get('partId');

  let query = 'SELECT * FROM spare_parts_used WHERE 1=1';
  const binds: any[] = [];
  if (partId) { query += ' AND part_id = ?'; binds.push(partId); }
  query += ' ORDER BY created_at DESC LIMIT 200';

  const logs = await env.DB.prepare(query).bind(...binds).all();
  return json(logs.results);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const {
    partId, partNumber, partName, quantity, unitCost, dateUsed,
    usedForType = 'ROUTINE_REPAIR', linkedRefId, linkedRefCode,
    machineId, machineCode, machineName, usedBy, technicianName, remarks
  } = body;

  if (!partId || !quantity || !unitCost) return err('partId, quantity and unitCost are required');

  const totalCost = Number((quantity * unitCost).toFixed(2));
  const id = generateId('spu');

  // Get part info if not provided
  let pNum = partNumber, pName = partName;
  if (!pNum || !pName) {
    const part = await env.DB.prepare('SELECT part_number, name FROM spare_parts WHERE id = ?').bind(partId).first<any>();
    if (part) { pNum = part.part_number; pName = part.name; }
  }

  await env.DB.prepare(
    `INSERT INTO spare_parts_used (id, part_id, part_number, part_name, quantity, unit_cost, total_cost, date_used,
     used_for_type, linked_ref_id, linked_ref_code, machine_id, machine_code, machine_name,
     used_by, technician_name, remarks, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    id, partId, pNum || '', pName || '', quantity, unitCost, totalCost,
    dateUsed || now().split('T')[0], usedForType, linkedRefId || null, linkedRefCode || null,
    machineId || null, machineCode || null, machineName || null,
    usedBy || null, technicianName || null, remarks || null, now()
  ).run();

  // Decrement stock
  await env.DB.prepare('UPDATE spare_parts SET current_stock = current_stock - ?, updated_at=? WHERE id=?')
    .bind(quantity, now(), partId).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'TECHNICIAN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'USE_SPARE_PART', 'Spare Parts', `Used ${quantity}x ${pNum} for ${usedForType} (Cost: ₹${totalCost})`);

  return json({ success: true, id, totalCost }, 201);
};


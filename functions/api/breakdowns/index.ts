// functions/api/breakdowns/index.ts
import { Env, json, err, parseBody, generateId, now, nextCode, logAudit } from '../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

function mapBreakdown(b: any) {
  return {
    ...b,
    partsUsed: tryParse(b.parts_used_json, []),
    photos: tryParse(b.photos_json, []),
    aiDiagnostics: tryParse(b.ai_diagnostics_json, {}),
    parts_used_json: undefined,
    photos_json: undefined,
    ai_diagnostics_json: undefined,
  };
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const machineId = url.searchParams.get('machineId');
  const status = url.searchParams.get('status');

  let query = `SELECT b.*,
    (SELECT json_group_array(json_object('id',bp.id,'partId',bp.part_id,'partNumber',bp.part_number,'partName',bp.part_name,'quantity',bp.quantity,'unitCost',bp.unit_cost))
     FROM breakdown_parts bp WHERE bp.breakdown_id = b.id) as parts_used_json,
    (SELECT json_group_array(json_object('id',bp2.id,'url',bp2.url,'fileName',bp2.file_name,'tag',bp2.tag,'uploadedAt',bp2.uploaded_at))
     FROM breakdown_photos bp2 WHERE bp2.breakdown_id = b.id) as photos_json
    FROM breakdowns b WHERE b.deleted_at IS NULL`;
  const binds: any[] = [];

  if (machineId) { query += ' AND b.machine_id = ?'; binds.push(machineId); }
  if (status) { query += ' AND b.status = ?'; binds.push(status); }
  query += ' ORDER BY b.created_at DESC LIMIT 200';

  const bds = await env.DB.prepare(query).bind(...binds).all();
  return json((bds.results as any[]).map(mapBreakdown));
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const {
    machineId, machineCode, machineName, area, reportedBy, assignedTo,
    status = 'REPORTED', priority = 'HIGH', failureMode, failureDescription,
    rootCause, actionTaken, downtimeStart, downtimeEnd, durationHours,
    partsUsed = [], photos = [], aiDiagnostics = {}
  } = body;

  if (!machineId || !failureMode || !failureDescription || !downtimeStart) {
    return err('machineId, failureMode, failureDescription and downtimeStart are required');
  }

  const id = generateId('bd');
  const code = await nextCode(env.DB, 'breakdowns', 'code', 'BD');

  await env.DB.prepare(
    `INSERT INTO breakdowns (id, code, machine_id, machine_code, machine_name, area, reported_by, assigned_to, status, priority,
     failure_mode, failure_description, root_cause, action_taken, downtime_start, downtime_end, duration_hours, ai_diagnostics_json, created_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    id, code, machineId, machineCode || '', machineName || '', area || '', reportedBy || '',
    assignedTo || null, status, priority, failureMode, failureDescription,
    rootCause || null, actionTaken || null, downtimeStart, downtimeEnd || null,
    durationHours || null, JSON.stringify(aiDiagnostics), now(), now()
  ).run();

  // Insert parts used
  for (const part of partsUsed) {
    const pid = generateId('bp');
    await env.DB.prepare(
      'INSERT INTO breakdown_parts (id, breakdown_id, part_id, part_number, part_name, quantity, unit_cost) VALUES (?,?,?,?,?,?,?)'
    ).bind(pid, id, part.partId || null, part.partNumber, part.partName, part.quantity, part.unitCost).run();
  }

  // Insert photos
  for (const photo of photos) {
    const phId = generateId('bph');
    await env.DB.prepare(
      'INSERT INTO breakdown_photos (id, breakdown_id, url, file_name, tag, uploaded_at) VALUES (?,?,?,?,?,?)'
    ).bind(phId, id, photo.url, photo.fileName || photo.file_name || '', photo.tag || 'PHOTO', photo.uploadedAt || photo.uploaded_at || now()).run();
  }

  // Update machine status to DOWN if reported
  if (status === 'REPORTED' || status === 'IN_PROGRESS') {
    await env.DB.prepare('UPDATE machines SET status=?, updated_at=? WHERE id=?').bind('DOWN', now(), machineId).run();
  }

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'OPERATOR';
  await logAudit(env.DB, actorId, actorName, actorRole, 'CREATE_BREAKDOWN', 'Breakdowns', `Raised ${code}: ${failureMode} on ${machineCode}`);

  return json({ success: true, id, code }, 201);
};



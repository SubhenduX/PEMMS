// functions/api/machines/index.ts
import { Env, json, err, parseBody, generateId, now, today, logAudit } from '../../_helpers';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const machines = await env.DB
    .prepare('SELECT * FROM machines WHERE deleted_at IS NULL ORDER BY code ASC')
    .all();

  // Attach documents to each machine
  const docs = await env.DB
    .prepare('SELECT * FROM machine_documents ORDER BY uploaded_at DESC')
    .all();

  const docsMap: Record<string, any[]> = {};
  for (const doc of docs.results as any[]) {
    if (!docsMap[doc.machine_id]) docsMap[doc.machine_id] = [];
    docsMap[doc.machine_id].push(doc);
  }

  const result = (machines.results as any[]).map(m => ({
    ...m,
    specs: tryParse(m.specs_json, {}),
    documents: docsMap[m.id] || [],
    specs_json: undefined,
  }));

  return json(result);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const {
    code, name, department, area, make, model, serialNumber,
    installationDate, criticality = 'MEDIUM', status = 'RUNNING',
    runningHmr = 0, photoUrl, specs = {}
  } = body;

  if (!code || !name || !department || !make || !model || !serialNumber) {
    return err('code, name, department, make, model, serialNumber are required');
  }

  const existing = await env.DB.prepare('SELECT id FROM machines WHERE code = ?').bind(code).first();
  if (existing) return err('Machine code already exists', 409);

  const id = generateId('mch');
  await env.DB.prepare(
    `INSERT INTO machines (id, code, name, department, area, make, model, serial_number, installation_date,
     criticality, status, running_hmr, last_hmr_update, photo_url, specs_json, created_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    id, code, name, department, area || '', make, model, serialNumber,
    installationDate || today(), criticality, status, runningHmr,
    today(), photoUrl || null, JSON.stringify(specs), now(), now()
  ).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'CREATE_MACHINE', 'Machines', `Registered machine: ${code} - ${name}`);

  return json({ success: true, id }, 201);
};

function tryParse(str: string | null, fallback: any): any {
  try { return str ? JSON.parse(str) : fallback; } catch { return fallback; }
}


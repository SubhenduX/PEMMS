// functions/api/pm/checklists/index.ts
import { Env, json, err, parseBody, generateId, now, logAudit } from '../../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const cls = await env.DB.prepare('SELECT * FROM pm_master_checklists ORDER BY created_at DESC').all();
  const result = (cls.results as any[]).map(c => ({
    ...c,
    items: tryParse(c.items_json, []),
    machineIds: tryParse(c.machine_ids_json, []),
    machineCodes: tryParse(c.machine_codes_json, []),
    machineNames: tryParse(c.machine_names_json, []),
    items_json: undefined,
    machine_ids_json: undefined,
    machine_codes_json: undefined,
    machine_names_json: undefined,
  }));
  return json(result);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const {
    machineId, machineCode, machineName, machineIds = [], machineCodes = [], machineNames = [],
    title, category, frequency, items = []
  } = body;

  if (!title || !category || !frequency) return err('title, category and frequency are required');

  const id = generateId('pmc');
  await env.DB.prepare(
    `INSERT INTO pm_master_checklists (id, machine_id, machine_code, machine_name, machine_ids_json,
     machine_codes_json, machine_names_json, title, category, frequency, items_json, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    id, machineId || null, machineCode || null, machineName || null,
    JSON.stringify(machineIds), JSON.stringify(machineCodes), JSON.stringify(machineNames),
    title, category, frequency, JSON.stringify(items), now()
  ).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'PLANT_ENGINEER';
  await logAudit(env.DB, actorId, actorName, actorRole, 'CREATE_PM_CHECKLIST', 'PM', `Created PM checklist: ${title}`);

  return json({ success: true, id }, 201);
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  // Delete by id passed as query param for bulk or use [id] route
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id) return err('id param required');
  await env.DB.prepare('DELETE FROM pm_master_checklists WHERE id = ?').bind(id).run();
  return json({ success: true });
};


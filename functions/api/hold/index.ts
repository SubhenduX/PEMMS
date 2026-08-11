// functions/api/hold/index.ts
import { Env, json, err, parseBody, generateId, now, nextCode, logAudit } from '../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

function mapHoldRecord(r: any) {
  return {
    ...r,
    photos: tryParse(r.photos_json, []),
    isDraft: Boolean(r.is_draft),
    photos_json: undefined,
    is_draft: undefined,
  };
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const status = url.searchParams.get('status');

  let query = 'SELECT * FROM hold_records WHERE deleted_at IS NULL';
  const binds: any[] = [];
  if (status) { query += ' AND status = ?'; binds.push(status); }
  query += ' ORDER BY created_at DESC LIMIT 200';

  const rows = await env.DB.prepare(query).bind(...binds).all();
  return json((rows.results as any[]).map(mapHoldRecord));
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const {
    lineNo, date, timeFrom, timeTo, caseNoFrom, caseNoTo, totalCases,
    status = 'HOLD', reason, recheckedDetails, recheckedDate, brandName,
    operatorName, shiftIncharge, supervisor, photos = [], isDraft = false,
    linkedBreakdownId
  } = body;

  const id = generateId('hld');
  const code = await nextCode(env.DB, 'HLD', 'hold_records');

  const calcCases = Number(totalCases !== undefined && totalCases !== null ? totalCases : (Number(caseNoTo || 0) - Number(caseNoFrom || 0) + 1));

  await env.DB.prepare(
    `INSERT INTO hold_records (id, code, line_no, date, time_from, time_to, case_no_from, case_no_to,
     total_cases, status, reason, rechecked_details, rechecked_date, brand_name, operator_name,
     shift_incharge, supervisor, photos_json, is_draft, linked_breakdown_id, created_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    id, code, lineNo || 'Line 1', date || now().split('T')[0], timeFrom || '00:00', timeTo || '23:59',
    Number(caseNoFrom || 0), Number(caseNoTo || 0), calcCases, status, reason || '',
    recheckedDetails || null, recheckedDate || null, brandName || '', operatorName || '',
    shiftIncharge || '', supervisor || '', JSON.stringify(photos), isDraft ? 1 : 0,
    linkedBreakdownId || null, now(), now()
  ).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'OPERATOR';
  await logAudit(env.DB, actorId, actorName, actorRole, 'CREATE_HOLD', 'Hold', `Created Hold record ${code} (Cases: ${calcCases})`);

  return json({ success: true, id, code }, 201);
};

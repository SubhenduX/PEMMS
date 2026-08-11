// functions/api/hold/[id].ts
import { Env, json, err, parseBody, now, logAudit } from '../../_helpers';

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

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const r = await env.DB.prepare('SELECT * FROM hold_records WHERE id = ? AND deleted_at IS NULL').bind(params.id).first<any>();
  if (!r) return err('Hold record not found', 404);
  return json(mapHoldRecord(r));
};

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const current = await env.DB.prepare('SELECT * FROM hold_records WHERE id = ? AND deleted_at IS NULL').bind(params.id).first<any>();
  if (!current) return err('Hold record not found', 404);

  const {
    lineNo = current.line_no, date = current.date, timeFrom = current.time_from, timeTo = current.time_to,
    caseNoFrom = current.case_no_from, caseNoTo = current.case_no_to, totalCases = current.total_cases,
    status = current.status, reason = current.reason, recheckedDetails = current.rechecked_details,
    recheckedDate = current.rechecked_date, brandName = current.brand_name, operatorName = current.operator_name,
    shiftIncharge = current.shift_incharge, supervisor = current.supervisor, photos, isDraft = current.is_draft,
    linkedBreakdownId = current.linked_breakdown_id
  } = body;

  const photosJson = photos !== undefined ? JSON.stringify(photos) : current.photos_json;

  await env.DB.prepare(
    `UPDATE hold_records SET line_no=?, date=?, time_from=?, time_to=?, case_no_from=?, case_no_to=?,
     total_cases=?, status=?, reason=?, rechecked_details=?, rechecked_date=?, brand_name=?,
     operator_name=?, shift_incharge=?, supervisor=?, photos_json=?, is_draft=?, linked_breakdown_id=?, updated_at=? WHERE id=?`
  ).bind(
    lineNo, date, timeFrom, timeTo, Number(caseNoFrom), Number(caseNoTo), Number(totalCases), status,
    reason, recheckedDetails ?? null, recheckedDate ?? null, brandName, operatorName, shiftIncharge,
    supervisor, photosJson, isDraft ? 1 : 0, linkedBreakdownId ?? null, now(), params.id
  ).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'OPERATOR';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_HOLD', 'Hold', `Updated Hold record ${current.code}`);

  return json({ success: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const current = await env.DB.prepare('SELECT * FROM hold_records WHERE id = ? AND deleted_at IS NULL').bind(params.id).first<any>();
  if (!current) return err('Hold record not found', 404);

  await env.DB.prepare('UPDATE hold_records SET deleted_at = ? WHERE id = ?').bind(now(), params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'OPERATOR';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_HOLD', 'Hold', `Deleted Hold record ${current.code}`);

  return json({ success: true });
};

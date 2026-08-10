// functions/api/training/[id].ts
import { Env, json, err, parseBody, now, logAudit } from '../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await parseBody<any>(request);
  const current = await env.DB.prepare('SELECT * FROM training_records WHERE id = ?').bind(params.id).first<any>();
  if (!current) return err('Training record not found', 404);

  const {
    title = current.title, trainer = current.trainer, traineeNames = current.trainee_names,
    trainingDate = current.training_date, competencyRating = current.competency_rating,
    sessionDetails = current.session_details, category = current.category,
    targetRole = current.target_role, expiryDate = current.expiry_date,
    status = current.status, participants
  } = body;

  const participantsJson = participants ? JSON.stringify(participants) : current.participants_json;

  await env.DB.prepare(
    `UPDATE training_records SET title=?, trainer=?, trainee_names=?, training_date=?, competency_rating=?,
     session_details=?, category=?, target_role=?, expiry_date=?, status=?, participants_json=? WHERE id=?`
  ).bind(title, trainer, traineeNames, trainingDate, competencyRating, sessionDetails, category, targetRole, expiryDate, status, participantsJson, params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_TRAINING', 'Training', `Updated training: ${title}`);

  return json({ success: true });
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const r = await env.DB.prepare('SELECT * FROM training_records WHERE id = ?').bind(params.id).first<any>();
  if (!r) return err('Training record not found', 404);

  await env.DB.prepare('DELETE FROM training_records WHERE id = ?').bind(params.id).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_TRAINING', 'Training', `Deleted training: ${r.title}`);

  return json({ success: true });
};

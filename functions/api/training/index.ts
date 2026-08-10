// functions/api/training/index.ts
import { Env, json, err, parseBody, generateId, now, logAudit } from '../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const records = await env.DB.prepare('SELECT * FROM training_records ORDER BY training_date DESC').all();
  const result = (records.results as any[]).map(r => ({
    ...r,
    participants: tryParse(r.participants_json, []),
    participants_json: undefined,
  }));
  return json(result);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const {
    title, trainer, traineeNames, trainingDate, competencyRating,
    sessionDetails, category, targetRole, expiryDate, status = 'COMPLETED', participants = []
  } = body;

  if (!title || !trainer || !trainingDate) return err('title, trainer and trainingDate are required');

  const id = generateId('tr');
  await env.DB.prepare(
    `INSERT INTO training_records (id, title, trainer, trainee_names, training_date, competency_rating, session_details, category, target_role, expiry_date, status, participants_json, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    id, title, trainer, traineeNames || null, trainingDate, competencyRating || null,
    sessionDetails || null, category || null, targetRole || null, expiryDate || null,
    status, JSON.stringify(participants), now()
  ).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'CREATE_TRAINING', 'Training', `Created training record: ${title}`);

  return json({ success: true, id }, 201);
};


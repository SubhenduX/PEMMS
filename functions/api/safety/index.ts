// functions/api/safety/index.ts
import { Env, json, err, parseBody, generateId, now, nextCode, logAudit } from '../../_helpers';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const status = url.searchParams.get('status');

  let query = 'SELECT * FROM safety_issues WHERE 1=1';
  const binds: any[] = [];
  if (status) { query += ' AND status = ?'; binds.push(status); }
  query += ' ORDER BY reported_at DESC LIMIT 200';

  const issues = await env.DB.prepare(query).bind(...binds).all();
  return json(issues.results);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const {
    location, department, type, description, reportedBy,
    status = 'OPEN', lotoRequired = false, immediateActionTaken
  } = body;

  if (!location || !type || !description || !reportedBy) {
    return err('location, type, description and reportedBy are required');
  }

  const id = generateId('si');
  const code = await nextCode(env.DB, 'safety_issues', 'code', 'SAFE');

  await env.DB.prepare(
    `INSERT INTO safety_issues (id, code, location, department, type, description, reported_by, status, loto_required, immediate_action_taken, reported_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(id, code, location, department || null, type, description, reportedBy, status, lotoRequired ? 1 : 0, immediateActionTaken || null, now(), now()).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'OPERATOR';
  await logAudit(env.DB, actorId, actorName, actorRole, 'CREATE_SAFETY_ISSUE', 'Safety', `Raised ${code}: ${type} at ${location}`);

  return json({ success: true, id, code }, 201);
};


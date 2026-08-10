// functions/api/machine-issues/index.ts
import { Env, json, err, parseBody, generateId, now, nextCode, logAudit } from '../../_helpers';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const machineId = url.searchParams.get('machineId');
  const status = url.searchParams.get('status');

  let query = 'SELECT * FROM machine_issues WHERE 1=1';
  const binds: any[] = [];
  if (machineId) { query += ' AND machine_id = ?'; binds.push(machineId); }
  if (status) { query += ' AND status = ?'; binds.push(status); }
  query += ' ORDER BY reported_at DESC LIMIT 200';

  const issues = await env.DB.prepare(query).bind(...binds).all();
  return json(issues.results);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);
  const {
    machineId, machineCode, machineName, reporterName, severity, tagType,
    description, status = 'OPEN', issueType, tagColor, reportedBy
  } = body;

  if (!machineId || !severity || !description) {
    return err('machineId, severity and description are required');
  }

  const id = generateId('mi');
  const code = await nextCode(env.DB, 'machine_issues', 'code', 'TAG');

  await env.DB.prepare(
    `INSERT INTO machine_issues (id, code, machine_id, machine_code, machine_name, reporter_name, severity, tag_type, description, status, issue_type, tag_color, reported_by, reported_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    id, code, machineId, machineCode || '', machineName || '', reporterName || null,
    severity, tagType || null, description, status, issueType || null, tagColor || null,
    reportedBy || null, now(), now()
  ).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'OPERATOR';
  await logAudit(env.DB, actorId, actorName, actorRole, 'CREATE_MACHINE_ISSUE', 'Machine Issues', `Raised ${code}: ${tagColor || 'Tag'} on ${machineCode}`);

  return json({ success: true, id, code }, 201);
};


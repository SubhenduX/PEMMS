// functions/api/audit-logs/index.ts
import { Env, json } from '../../_helpers';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const module = url.searchParams.get('module');
  const userId = url.searchParams.get('userId');
  const limit = parseInt(url.searchParams.get('limit') || '100');

  let query = 'SELECT * FROM audit_logs WHERE 1=1';
  const binds: any[] = [];
  if (module) { query += ' AND module = ?'; binds.push(module); }
  if (userId) { query += ' AND user_id = ?'; binds.push(userId); }
  query += ' ORDER BY timestamp DESC LIMIT ?';
  binds.push(Math.min(limit, 500));

  const logs = await env.DB.prepare(query).bind(...binds).all();
  return json(logs.results);
};


// functions/api/_helpers.ts
// Shared utilities for all API handlers

export interface Env {
  DB: D1Database;
  STORAGE: R2Bucket;
  GEMINI_API_KEY?: string;
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function err(message: string, status = 400): Response {
  return json({ error: message }, status);
}

export function nanoid(): string {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 12);
}

export function generateId(prefix: string): string {
  return `${prefix}-${nanoid()}`;
}

export function now(): string {
  return new Date().toISOString();
}

export function today(): string {
  return new Date().toISOString().split('T')[0];
}

/** Parse JSON from request body safely */
export async function parseBody<T>(req: Request): Promise<T> {
  try {
    return await req.json() as T;
  } catch {
    return {} as T;
  }
}

/** Generate next sequential code like BD-2026-005 */
export async function nextCode(db: D1Database, table: string, column: string, prefix: string): Promise<string> {
  const year = new Date().getFullYear();
  const pattern = `${prefix}-${year}-%`;
  const result = await db
    .prepare(`SELECT ${column} FROM ${table} WHERE ${column} LIKE ? ORDER BY ${column} DESC LIMIT 1`)
    .bind(pattern)
    .first<Record<string, string>>();
  
  if (!result) return `${prefix}-${year}-001`;
  
  const parts = (result[column] as string).split('-');
  const num = parseInt(parts[parts.length - 1]) + 1;
  return `${prefix}-${year}-${String(num).padStart(3, '0')}`;
}

/** Log an audit entry */
export async function logAudit(
  db: D1Database,
  userId: string,
  userName: string,
  role: string,
  action: string,
  module: string,
  details: string
): Promise<void> {
  const id = `al-${nanoid()}`;
  await db
    .prepare('INSERT INTO audit_logs (id, user_id, user_name, role, action, module, details) VALUES (?,?,?,?,?,?,?)')
    .bind(id, userId, userName, role, action, module, details)
    .run();
}

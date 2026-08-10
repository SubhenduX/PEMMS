// functions/api/auth/login.ts
import { Env, json, err, parseBody, logAudit } from '../../_helpers';

interface LoginBody {
  email: string;
  password: string;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const { email, password } = await parseBody<LoginBody>(request);

  if (!email || !password) return err('Email and password are required', 400);

  const user = await env.DB
    .prepare('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL')
    .bind(email.toLowerCase().trim())
    .first<Record<string, any>>();

  if (!user) return err('Invalid email or password', 401);

  // Demo: plaintext password check (production would use bcrypt/argon2)
  if (user.password_hash !== password) return err('Invalid email or password', 401);

  // Check user approval status if explicitly set to 0 or false
  if (user.approved !== undefined && user.approved !== null && (user.approved === 0 || user.approved === false || user.approved === '0')) {
    return err('Your account is pending admin approval. Please contact a plant manager or administrator.', 403);
  }

  await logAudit(env.DB, user.id, user.name, user.role, 'LOGIN', 'Auth', `User logged in from ${request.headers.get('cf-connecting-ip') || 'unknown IP'}`);

  const { password_hash: _ph, deleted_at: _da, ...safeUser } = user;

  return json({
    success: true,
    user: {
      id: safeUser.id,
      name: safeUser.name,
      email: safeUser.email,
      role: safeUser.role,
      department: safeUser.department,
      shift: safeUser.shift,
      avatar: safeUser.avatar ?? null,
      approved: safeUser.approved !== undefined ? Boolean(Number(safeUser.approved)) : true,
    }
  });
};



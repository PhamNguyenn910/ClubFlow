import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Router, json } from 'express';
import { ApiError, Fields, isStorageText, unauthenticated, forbiddenRole } from './domain/http.mjs';

const invalidCredentials = () =>
  new ApiError(401, 'INVALID_CREDENTIALS', 'The e-mail or the password is not correct.');
const publicUser = (row) => ({ id: row.id, role: row.role, email: row.email, ...row.profile });

export function authorize(pool, config, roles) {
  return async (req, res, next) => {
    let claims;
    try {
      const token = /^Bearer (\S+)$/i.exec(req.get('Authorization') ?? '')?.[1];
      claims = jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'], maxAge: '24h' });
      if (!Number.isInteger(claims.exp) || !isStorageText(claims.sub)) throw unauthenticated();
    } catch {
      throw unauthenticated();
    }
    const { rows } = await pool.query(
      'SELECT id,email,role,profile FROM accounts WHERE id=$1 AND password_hash IS NOT NULL',
      [claims.sub],
    );
    if (!rows.length || rows[0].role !== claims.role) throw unauthenticated();
    req.user = publicUser(rows[0]);
    if (!roles.includes(claims.role)) throw forbiddenRole(req.user.role);
    next();
  };
}

export function authRouter(pool, config) {
  const router = Router();
  router.post('/login', json({ limit: '256kb' }), async (req, res) => {
    const { email, password } = req.body ?? {};
    const fields = new Fields();
    if (typeof email !== 'string' || !email.trim())
      fields.add('email', 'Enter your e-mail address.');
    if (typeof password !== 'string' || !password) fields.add('password', 'Enter your password.');
    fields.check();
    if (!isStorageText(email) || !isStorageText(password)) throw invalidCredentials();
    const { rows } = await pool.query('SELECT * FROM accounts WHERE lower(email)=lower($1)', [
      email.trim(),
    ]);
    const user = rows[0];
    if (!user?.password_hash || !(await bcrypt.compare(password, user.password_hash))) {
      throw invalidCredentials();
    }
    res.json({
      token: jwt.sign({ role: user.role }, config.JWT_SECRET, {
        algorithm: 'HS256',
        subject: user.id,
        expiresIn: '24h',
      }),
      user: publicUser(user),
    });
  });
  router.get(
    '/me',
    authorize(pool, config, ['applicant', 'interviewer', 'executive']),
    (req, res) => res.json(req.user),
  );
  return router;
}

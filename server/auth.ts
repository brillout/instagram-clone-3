import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import type { NextFunction, Request, Response } from 'express'
import { db } from './db.ts'
import type { UserRow } from './db.ts'

const JWT_SECRET = process.env.JWT_SECRET || 'instagram-clone-dev-secret-change-me'
const COOKIE_NAME = 'token'
const TOKEN_TTL = '30d'

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10)
}

export function verifyPassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash)
}

export function signToken(userId: number): string {
  return jwt.sign({ uid: userId }, JWT_SECRET, { expiresIn: TOKEN_TTL })
}

export function setAuthCookie(res: Response, userId: number): void {
  res.cookie(COOKIE_NAME, signToken(userId), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  })
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME)
}

function userIdFromRequest(req: Request): number | null {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) return null
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { uid: number }
    return payload.uid
  } catch {
    return null
  }
}

const getUserById = db.prepare('SELECT * FROM users WHERE id = ?')

export interface AuthedRequest extends Request {
  user?: UserRow
}

/** Populates req.user when a valid session cookie is present; never blocks. */
export function attachUser(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const uid = userIdFromRequest(req)
  if (uid != null) {
    req.user = getUserById.get(uid) as UserRow | undefined
  }
  next()
}

/** Blocks the request with 401 unless a valid, existing user is attached. */
export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' })
    return
  }
  next()
}

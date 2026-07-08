import { Router } from 'express'
import { db } from '../db.ts'
import type { UserRow } from '../db.ts'
import {
  attachUser,
  clearAuthCookie,
  hashPassword,
  requireAuth,
  setAuthCookie,
  verifyPassword,
} from '../auth.ts'
import type { AuthedRequest } from '../auth.ts'
import { serializeUser } from '../serialize.ts'
import { generateAvatarSVG } from '../images.ts'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const UPLOADS_DIR = resolve(__dirname, '..', '..', 'uploads')

const router = Router()

const USERNAME_RE = /^[a-zA-Z0-9._]{3,30}$/
const RESERVED = new Set([
  'me', 'saved', 'search', 'suggestions', 'explore', 'api', 'uploads',
  'login', 'register', 'logout', 'accounts', 'create', 'admin', 'root',
  'null', 'undefined', 'settings', 'home', 'direct', 'reels', 'stories',
])

const findByUsername = db.prepare('SELECT * FROM users WHERE username = ? COLLATE NOCASE')
const findByEmail = db.prepare('SELECT * FROM users WHERE email = ? COLLATE NOCASE')
const insertUser = db.prepare(
  `INSERT INTO users (username, full_name, email, password_hash, avatar_url, bio)
   VALUES (@username, @full_name, @email, @password_hash, @avatar_url, @bio)`,
)

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2)
  return parts[0][0] + parts[parts.length - 1][0]
}

/** Generates a gradient avatar for a freshly registered user. */
function createAvatarFor(username: string, fullName: string): string {
  const dir = resolve(UPLOADS_DIR, 'avatars')
  mkdirSync(dir, { recursive: true })
  const filename = `avatar-${username}-${Date.now()}.svg`
  writeFileSync(resolve(dir, filename), generateAvatarSVG(username, initialsOf(fullName || username)))
  return `/uploads/avatars/${filename}`
}

router.post('/register', (req, res) => {
  const username = String(req.body.username ?? '').trim()
  const fullName = String(req.body.fullName ?? '').trim()
  const email = String(req.body.email ?? '').trim().toLowerCase()
  const password = String(req.body.password ?? '')

  if (!USERNAME_RE.test(username)) {
    return res
      .status(400)
      .json({ error: 'Username must be 3–30 characters: letters, numbers, dots or underscores.' })
  }
  if (RESERVED.has(username.toLowerCase())) {
    return res.status(409).json({ error: 'That username is reserved. Please choose another.' })
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' })
  }
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' })
  }
  if (findByUsername.get(username)) {
    return res.status(409).json({ error: 'That username is taken.' })
  }
  if (email && findByEmail.get(email)) {
    return res.status(409).json({ error: 'An account with that email already exists.' })
  }

  const info = insertUser.run({
    username,
    full_name: fullName,
    email: email || null,
    password_hash: hashPassword(password),
    avatar_url: createAvatarFor(username, fullName),
    bio: '',
  })
  const userId = Number(info.lastInsertRowid)
  setAuthCookie(res, userId)
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as UserRow
  res.status(201).json({ user: serializeUser(user, userId) })
})

router.post('/login', (req, res) => {
  const identifier = String(req.body.username ?? '').trim()
  const password = String(req.body.password ?? '')
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Enter your username and password.' })
  }
  const user =
    (findByUsername.get(identifier) as UserRow | undefined) ??
    (findByEmail.get(identifier.toLowerCase()) as UserRow | undefined)
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Sorry, your credentials were incorrect. Please try again.' })
  }
  setAuthCookie(res, user.id)
  res.json({ user: serializeUser(user, user.id) })
})

router.post('/logout', (_req, res) => {
  clearAuthCookie(res)
  res.json({ ok: true })
})

router.get('/me', attachUser, requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!
  res.json({ user: serializeUser(user, user.id) })
})

export default router

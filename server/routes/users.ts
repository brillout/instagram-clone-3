import { Router } from 'express'
import { db } from '../db.ts'
import { requireAuth } from '../auth.ts'
import type { AuthedRequest } from '../auth.ts'
import { uploadAvatar } from '../upload.ts'
import { findUserByUsername, serializePost, serializeUser, serializeUserById } from '../serialize.ts'

const router = Router()

interface PostRow {
  id: number
  user_id: number
  image_url: string
  caption: string
  location: string
  created_at: string
}

interface MiniUserRow {
  id: number
  username: string
  full_name: string
  avatar_url: string | null
  bio: string
}

const stmt = {
  postsByUser: db.prepare(
    `SELECT * FROM posts WHERE user_id = ? ORDER BY datetime(created_at) DESC, id DESC`,
  ),
  savedPosts: db.prepare(
    `SELECT p.* FROM saves s JOIN posts p ON p.id = s.post_id
     WHERE s.user_id = ? ORDER BY datetime(s.created_at) DESC`,
  ),
  follow: db.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)'),
  unfollow: db.prepare('DELETE FROM follows WHERE follower_id = ? AND following_id = ?'),
  followers: db.prepare(
    `SELECT u.id, u.username, u.full_name, u.avatar_url, u.bio FROM follows f
     JOIN users u ON u.id = f.follower_id WHERE f.following_id = ?
     ORDER BY datetime(f.created_at) DESC`,
  ),
  following: db.prepare(
    `SELECT u.id, u.username, u.full_name, u.avatar_url, u.bio FROM follows f
     JOIN users u ON u.id = f.following_id WHERE f.follower_id = ?
     ORDER BY datetime(f.created_at) DESC`,
  ),
  suggestions: db.prepare(
    `SELECT id, username, full_name, avatar_url, bio FROM users
     WHERE id != @me
       AND id NOT IN (SELECT following_id FROM follows WHERE follower_id = @me)
     ORDER BY (SELECT COUNT(*) FROM follows WHERE following_id = users.id) DESC, RANDOM()
     LIMIT @limit`,
  ),
  search: db.prepare(
    `SELECT id, username, full_name, avatar_url, bio FROM users
     WHERE username LIKE @q OR full_name LIKE @q
     ORDER BY username LIMIT 20`,
  ),
  updateProfile: db.prepare(
    `UPDATE users SET full_name = @full_name, bio = @bio, website = @website WHERE id = @id`,
  ),
  updateAvatar: db.prepare('UPDATE users SET avatar_url = ? WHERE id = ?'),
}

function miniUser(u: MiniUserRow, viewerId: number) {
  return {
    id: u.id,
    username: u.username,
    fullName: u.full_name,
    avatarUrl: u.avatar_url,
    bio: u.bio,
    isMe: u.id === viewerId,
    isFollowedByMe: !!db
      .prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?')
      .get(viewerId, u.id),
  }
}

// --- Literal routes (registered before /:username) ------------------------

router.get('/suggestions', requireAuth, (req: AuthedRequest, res) => {
  const me = req.user!.id
  const limit = Math.min(10, Math.max(1, parseInt(String(req.query.limit ?? '5'), 10) || 5))
  const rows = stmt.suggestions.all({ me, limit }) as MiniUserRow[]
  res.json({ users: rows.map((u) => miniUser(u, me)) })
})

router.get('/search', requireAuth, (req: AuthedRequest, res) => {
  const q = String(req.query.q ?? '').trim()
  if (!q) return res.json({ users: [] })
  const rows = stmt.search.all({ q: `%${q}%` }) as MiniUserRow[]
  res.json({ users: rows.map((u) => miniUser(u, req.user!.id)) })
})

router.get('/saved', requireAuth, (req: AuthedRequest, res) => {
  const me = req.user!.id
  const rows = stmt.savedPosts.all(me) as PostRow[]
  res.json({ posts: rows.map((p) => serializePost(p, me, false)) })
})

router.patch('/me', requireAuth, (req: AuthedRequest, res) => {
  const me = req.user!.id
  const full_name = String(req.body.fullName ?? '').trim().slice(0, 80)
  const bio = String(req.body.bio ?? '').slice(0, 300)
  const website = String(req.body.website ?? '').trim().slice(0, 120)
  stmt.updateProfile.run({ id: me, full_name, bio, website })
  res.json({ user: serializeUserById(me, me) })
})

router.post('/me/avatar', requireAuth, uploadAvatar.single('avatar'), (req: AuthedRequest, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded.' })
  const url = `/uploads/avatars/${req.file.filename}`
  stmt.updateAvatar.run(url, req.user!.id)
  res.json({ user: serializeUserById(req.user!.id, req.user!.id) })
})

// --- Username-scoped routes ----------------------------------------------

router.get('/:username', requireAuth, (req: AuthedRequest, res) => {
  const user = findUserByUsername(req.params.username)
  if (!user) return res.status(404).json({ error: 'User not found.' })
  res.json({ user: serializeUser(user, req.user!.id) })
})

router.get('/:username/posts', requireAuth, (req: AuthedRequest, res) => {
  const user = findUserByUsername(req.params.username)
  if (!user) return res.status(404).json({ error: 'User not found.' })
  const rows = stmt.postsByUser.all(user.id) as PostRow[]
  res.json({ posts: rows.map((p) => serializePost(p, req.user!.id, false)) })
})

router.post('/:username/follow', requireAuth, (req: AuthedRequest, res) => {
  const user = findUserByUsername(req.params.username)
  if (!user) return res.status(404).json({ error: 'User not found.' })
  if (user.id === req.user!.id) return res.status(400).json({ error: 'You cannot follow yourself.' })
  stmt.follow.run(req.user!.id, user.id)
  res.json({ user: serializeUser(user, req.user!.id) })
})

router.delete('/:username/follow', requireAuth, (req: AuthedRequest, res) => {
  const user = findUserByUsername(req.params.username)
  if (!user) return res.status(404).json({ error: 'User not found.' })
  stmt.unfollow.run(req.user!.id, user.id)
  res.json({ user: serializeUser(user, req.user!.id) })
})

router.get('/:username/followers', requireAuth, (req: AuthedRequest, res) => {
  const user = findUserByUsername(req.params.username)
  if (!user) return res.status(404).json({ error: 'User not found.' })
  const rows = stmt.followers.all(user.id) as MiniUserRow[]
  res.json({ users: rows.map((u) => miniUser(u, req.user!.id)) })
})

router.get('/:username/following', requireAuth, (req: AuthedRequest, res) => {
  const user = findUserByUsername(req.params.username)
  if (!user) return res.status(404).json({ error: 'User not found.' })
  const rows = stmt.following.all(user.id) as MiniUserRow[]
  res.json({ users: rows.map((u) => miniUser(u, req.user!.id)) })
})

export default router

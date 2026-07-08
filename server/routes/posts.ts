import { Router } from 'express'
import { db } from '../db.ts'
import { requireAuth } from '../auth.ts'
import type { AuthedRequest } from '../auth.ts'
import { uploadPost } from '../upload.ts'
import { serializePost, serializePostById, serializeComment } from '../serialize.ts'

const router = Router()

interface PostRow {
  id: number
  user_id: number
  image_url: string
  caption: string
  location: string
  created_at: string
}

const stmt = {
  insertPost: db.prepare(
    `INSERT INTO posts (user_id, image_url, caption, location) VALUES (?, ?, ?, ?)`,
  ),
  feed: db.prepare(
    `SELECT * FROM posts
     WHERE user_id = @me
        OR user_id IN (SELECT following_id FROM follows WHERE follower_id = @me)
     ORDER BY datetime(created_at) DESC, id DESC
     LIMIT @limit OFFSET @offset`,
  ),
  explore: db.prepare(
    `SELECT * FROM posts
     ORDER BY (SELECT COUNT(*) FROM likes WHERE likes.post_id = posts.id) DESC,
              datetime(created_at) DESC, id DESC
     LIMIT @limit OFFSET @offset`,
  ),
  postById: db.prepare('SELECT * FROM posts WHERE id = ?'),
  deletePost: db.prepare('DELETE FROM posts WHERE id = ? AND user_id = ?'),
  like: db.prepare('INSERT OR IGNORE INTO likes (user_id, post_id) VALUES (?, ?)'),
  unlike: db.prepare('DELETE FROM likes WHERE user_id = ? AND post_id = ?'),
  save: db.prepare('INSERT OR IGNORE INTO saves (user_id, post_id) VALUES (?, ?)'),
  unsave: db.prepare('DELETE FROM saves WHERE user_id = ? AND post_id = ?'),
  insertComment: db.prepare('INSERT INTO comments (post_id, user_id, text) VALUES (?, ?, ?)'),
  commentById: db.prepare(
    `SELECT c.id, c.text, c.created_at, u.id AS uid, u.username, u.avatar_url
     FROM comments c JOIN users u ON u.id = c.user_id WHERE c.id = ?`,
  ),
  deleteComment: db.prepare('DELETE FROM comments WHERE id = ?'),
  commentOwner: db.prepare(
    `SELECT c.user_id AS commenter, p.user_id AS post_owner
     FROM comments c JOIN posts p ON p.id = c.post_id WHERE c.id = ?`,
  ),
  likedUsers: db.prepare(
    `SELECT u.id, u.username, u.full_name, u.avatar_url
     FROM likes l JOIN users u ON u.id = l.user_id
     WHERE l.post_id = ? ORDER BY datetime(l.created_at) DESC`,
  ),
}

function parsePaging(req: AuthedRequest): { limit: number; offset: number; page: number } {
  const page = Math.max(1, parseInt(String(req.query.page ?? '1'), 10) || 1)
  const limit = Math.min(30, Math.max(1, parseInt(String(req.query.limit ?? '10'), 10) || 10))
  return { limit, offset: (page - 1) * limit, page }
}

// --- Feed & explore -------------------------------------------------------

router.get('/feed', requireAuth, (req: AuthedRequest, res) => {
  const me = req.user!.id
  const { limit, offset, page } = parsePaging(req)
  const rows = stmt.feed.all({ me, limit: limit + 1, offset }) as PostRow[]
  const hasMore = rows.length > limit
  const posts = rows.slice(0, limit).map((p) => serializePost(p, me, true))
  res.json({ posts, page, hasMore })
})

router.get('/explore', requireAuth, (req: AuthedRequest, res) => {
  const me = req.user!.id
  const { limit, offset, page } = parsePaging(req)
  const rows = stmt.explore.all({ limit: limit + 1, offset }) as PostRow[]
  const hasMore = rows.length > limit
  const posts = rows.slice(0, limit).map((p) => serializePost(p, me, false))
  res.json({ posts, page, hasMore })
})

// --- Create & read a single post -----------------------------------------

router.post('/', requireAuth, uploadPost.single('image'), (req: AuthedRequest, res) => {
  if (!req.file) return res.status(400).json({ error: 'An image is required to create a post.' })
  const caption = String(req.body.caption ?? '').slice(0, 2200)
  const location = String(req.body.location ?? '').slice(0, 120)
  const imageUrl = `/uploads/posts/${req.file.filename}`
  const info = stmt.insertPost.run(req.user!.id, imageUrl, caption, location)
  const post = serializePostById(Number(info.lastInsertRowid), req.user!.id, true)
  res.status(201).json({ post })
})

router.get('/:id', requireAuth, (req: AuthedRequest, res) => {
  const post = serializePostById(Number(req.params.id), req.user!.id, true)
  if (!post) return res.status(404).json({ error: 'Post not found.' })
  res.json({ post })
})

router.delete('/:id', requireAuth, (req: AuthedRequest, res) => {
  const info = stmt.deletePost.run(Number(req.params.id), req.user!.id)
  if (info.changes === 0) return res.status(404).json({ error: 'Post not found or not yours.' })
  res.json({ ok: true })
})

// --- Likes ----------------------------------------------------------------

function ensurePost(id: number): PostRow | undefined {
  return stmt.postById.get(id) as PostRow | undefined
}

router.post('/:id/like', requireAuth, (req: AuthedRequest, res) => {
  const id = Number(req.params.id)
  if (!ensurePost(id)) return res.status(404).json({ error: 'Post not found.' })
  stmt.like.run(req.user!.id, id)
  res.json({ post: serializePostById(id, req.user!.id) })
})

router.delete('/:id/like', requireAuth, (req: AuthedRequest, res) => {
  const id = Number(req.params.id)
  if (!ensurePost(id)) return res.status(404).json({ error: 'Post not found.' })
  stmt.unlike.run(req.user!.id, id)
  res.json({ post: serializePostById(id, req.user!.id) })
})

router.get('/:id/likes', requireAuth, (req: AuthedRequest, res) => {
  const id = Number(req.params.id)
  if (!ensurePost(id)) return res.status(404).json({ error: 'Post not found.' })
  const rows = stmt.likedUsers.all(id) as {
    id: number
    username: string
    full_name: string
    avatar_url: string | null
  }[]
  res.json({
    users: rows.map((u) => ({
      id: u.id,
      username: u.username,
      fullName: u.full_name,
      avatarUrl: u.avatar_url,
    })),
  })
})

// --- Saves ----------------------------------------------------------------

router.post('/:id/save', requireAuth, (req: AuthedRequest, res) => {
  const id = Number(req.params.id)
  if (!ensurePost(id)) return res.status(404).json({ error: 'Post not found.' })
  stmt.save.run(req.user!.id, id)
  res.json({ post: serializePostById(id, req.user!.id) })
})

router.delete('/:id/save', requireAuth, (req: AuthedRequest, res) => {
  const id = Number(req.params.id)
  if (!ensurePost(id)) return res.status(404).json({ error: 'Post not found.' })
  stmt.unsave.run(req.user!.id, id)
  res.json({ post: serializePostById(id, req.user!.id) })
})

// --- Comments -------------------------------------------------------------

router.post('/:id/comments', requireAuth, (req: AuthedRequest, res) => {
  const id = Number(req.params.id)
  if (!ensurePost(id)) return res.status(404).json({ error: 'Post not found.' })
  const text = String(req.body.text ?? '').trim().slice(0, 1000)
  if (!text) return res.status(400).json({ error: 'Comment cannot be empty.' })
  const info = stmt.insertComment.run(id, req.user!.id, text)
  const row = stmt.commentById.get(Number(info.lastInsertRowid)) as Parameters<typeof serializeComment>[0]
  res.status(201).json({ comment: serializeComment(row) })
})

router.delete('/:id/comments/:commentId', requireAuth, (req: AuthedRequest, res) => {
  const commentId = Number(req.params.commentId)
  const owner = stmt.commentOwner.get(commentId) as
    | { commenter: number; post_owner: number }
    | undefined
  if (!owner) return res.status(404).json({ error: 'Comment not found.' })
  // A comment can be removed by its author or by the owner of the post.
  if (owner.commenter !== req.user!.id && owner.post_owner !== req.user!.id) {
    return res.status(403).json({ error: 'Not allowed.' })
  }
  stmt.deleteComment.run(commentId)
  res.json({ ok: true })
})

export default router

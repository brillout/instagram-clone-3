import { db } from './db.ts'

export interface PublicUser {
  id: number
  username: string
  fullName: string
  avatarUrl: string | null
  bio: string
  website: string
  postCount: number
  followerCount: number
  followingCount: number
  isFollowedByMe: boolean
  isMe: boolean
  createdAt: string
}

export interface PublicComment {
  id: number
  text: string
  createdAt: string
  author: { id: number; username: string; avatarUrl: string | null }
}

export interface PublicPost {
  id: number
  imageUrl: string
  caption: string
  location: string
  createdAt: string
  author: { id: number; username: string; fullName: string; avatarUrl: string | null }
  likeCount: number
  commentCount: number
  likedByMe: boolean
  savedByMe: boolean
  comments?: PublicComment[]
}

const stmt = {
  userById: db.prepare('SELECT * FROM users WHERE id = ?'),
  userByUsername: db.prepare('SELECT * FROM users WHERE username = ? COLLATE NOCASE'),
  postCount: db.prepare('SELECT COUNT(*) n FROM posts WHERE user_id = ?'),
  followerCount: db.prepare('SELECT COUNT(*) n FROM follows WHERE following_id = ?'),
  followingCount: db.prepare('SELECT COUNT(*) n FROM follows WHERE follower_id = ?'),
  isFollowing: db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?'),
  likeCount: db.prepare('SELECT COUNT(*) n FROM likes WHERE post_id = ?'),
  commentCount: db.prepare('SELECT COUNT(*) n FROM comments WHERE post_id = ?'),
  likedByMe: db.prepare('SELECT 1 FROM likes WHERE user_id = ? AND post_id = ?'),
  savedByMe: db.prepare('SELECT 1 FROM saves WHERE user_id = ? AND post_id = ?'),
  postById: db.prepare('SELECT * FROM posts WHERE id = ?'),
  commentsForPost: db.prepare(
    `SELECT c.id, c.text, c.created_at, u.id AS uid, u.username, u.avatar_url
     FROM comments c JOIN users u ON u.id = c.user_id
     WHERE c.post_id = ? ORDER BY c.created_at ASC, c.id ASC`,
  ),
}

interface UserRow {
  id: number
  username: string
  full_name: string
  avatar_url: string | null
  bio: string
  website: string
  created_at: string
}

interface PostRow {
  id: number
  user_id: number
  image_url: string
  caption: string
  location: string
  created_at: string
}

interface CountRow {
  n: number
}

export function serializeUser(user: UserRow, viewerId: number | null): PublicUser {
  return {
    id: user.id,
    username: user.username,
    fullName: user.full_name,
    avatarUrl: user.avatar_url,
    bio: user.bio,
    website: user.website,
    postCount: (stmt.postCount.get(user.id) as CountRow).n,
    followerCount: (stmt.followerCount.get(user.id) as CountRow).n,
    followingCount: (stmt.followingCount.get(user.id) as CountRow).n,
    isFollowedByMe: viewerId != null && !!stmt.isFollowing.get(viewerId, user.id),
    isMe: viewerId === user.id,
    createdAt: user.created_at,
  }
}

export function serializeUserById(userId: number, viewerId: number | null): PublicUser | null {
  const user = stmt.userById.get(userId) as UserRow | undefined
  return user ? serializeUser(user, viewerId) : null
}

export function findUserByUsername(username: string): UserRow | undefined {
  return stmt.userByUsername.get(username) as UserRow | undefined
}

function serializeComment(row: {
  id: number
  text: string
  created_at: string
  uid: number
  username: string
  avatar_url: string | null
}): PublicComment {
  return {
    id: row.id,
    text: row.text,
    createdAt: row.created_at,
    author: { id: row.uid, username: row.username, avatarUrl: row.avatar_url },
  }
}

export function serializePost(post: PostRow, viewerId: number | null, includeComments = false): PublicPost {
  const author = stmt.userById.get(post.user_id) as UserRow
  const result: PublicPost = {
    id: post.id,
    imageUrl: post.image_url,
    caption: post.caption,
    location: post.location,
    createdAt: post.created_at,
    author: {
      id: author.id,
      username: author.username,
      fullName: author.full_name,
      avatarUrl: author.avatar_url,
    },
    likeCount: (stmt.likeCount.get(post.id) as CountRow).n,
    commentCount: (stmt.commentCount.get(post.id) as CountRow).n,
    likedByMe: viewerId != null && !!stmt.likedByMe.get(viewerId, post.id),
    savedByMe: viewerId != null && !!stmt.savedByMe.get(viewerId, post.id),
  }
  if (includeComments) {
    result.comments = (stmt.commentsForPost.all(post.id) as Parameters<typeof serializeComment>[0][]).map(
      serializeComment,
    )
  }
  return result
}

export function serializePostById(postId: number, viewerId: number | null, includeComments = false): PublicPost | null {
  const post = stmt.postById.get(postId) as PostRow | undefined
  return post ? serializePost(post, viewerId, includeComments) : null
}

export { serializeComment }

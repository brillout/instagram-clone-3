export interface User {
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

export interface MiniUser {
  id: number
  username: string
  fullName: string
  avatarUrl: string | null
  bio?: string
  isMe?: boolean
  isFollowedByMe?: boolean
}

export interface Comment {
  id: number
  text: string
  createdAt: string
  author: { id: number; username: string; avatarUrl: string | null }
}

export interface Post {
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
  comments?: Comment[]
}

export interface Paginated<T> {
  posts: T[]
  page: number
  hasMore: boolean
}

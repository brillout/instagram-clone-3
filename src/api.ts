import type { Comment, MiniUser, Paginated, Post, User } from './types'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof FormData)
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...options.headers,
    },
  })
  const isJson = res.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await res.json() : null
  if (!res.ok) {
    throw new ApiError(data?.error || `Request failed (${res.status})`, res.status)
  }
  return data as T
}

const get = <T>(path: string) => request<T>(path)
const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined })
const patch = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'PATCH', body: JSON.stringify(body) })
const del = <T>(path: string) => request<T>(path, { method: 'DELETE' })

export const api = {
  // Auth
  register: (b: { username: string; fullName: string; email: string; password: string }) =>
    post<{ user: User }>('/api/auth/register', b),
  login: (b: { username: string; password: string }) => post<{ user: User }>('/api/auth/login', b),
  logout: () => post<{ ok: true }>('/api/auth/logout'),
  me: () => get<{ user: User }>('/api/auth/me'),

  // Feed & posts
  feed: (page: number, limit = 5) =>
    get<Paginated<Post>>(`/api/posts/feed?page=${page}&limit=${limit}`),
  explore: (page: number, limit = 24) =>
    get<Paginated<Post>>(`/api/posts/explore?page=${page}&limit=${limit}`),
  post: (id: number) => get<{ post: Post }>(`/api/posts/${id}`),
  createPost: (form: FormData) =>
    request<{ post: Post }>('/api/posts', { method: 'POST', body: form }),
  deletePost: (id: number) => del<{ ok: true }>(`/api/posts/${id}`),
  likePost: (id: number) => post<{ post: Post }>(`/api/posts/${id}/like`),
  unlikePost: (id: number) => del<{ post: Post }>(`/api/posts/${id}/like`),
  savePost: (id: number) => post<{ post: Post }>(`/api/posts/${id}/save`),
  unsavePost: (id: number) => del<{ post: Post }>(`/api/posts/${id}/save`),
  postLikers: (id: number) => get<{ users: MiniUser[] }>(`/api/posts/${id}/likes`),
  addComment: (id: number, text: string) =>
    post<{ comment: Comment }>(`/api/posts/${id}/comments`, { text }),
  deleteComment: (postId: number, commentId: number) =>
    del<{ ok: true }>(`/api/posts/${postId}/comments/${commentId}`),

  // Users
  user: (username: string) => get<{ user: User }>(`/api/users/${username}`),
  userPosts: (username: string) => get<{ posts: Post[] }>(`/api/users/${username}/posts`),
  follow: (username: string) => post<{ user: User }>(`/api/users/${username}/follow`),
  unfollow: (username: string) => del<{ user: User }>(`/api/users/${username}/follow`),
  followers: (username: string) => get<{ users: MiniUser[] }>(`/api/users/${username}/followers`),
  following: (username: string) => get<{ users: MiniUser[] }>(`/api/users/${username}/following`),
  suggestions: (limit = 5) => get<{ users: MiniUser[] }>(`/api/users/suggestions?limit=${limit}`),
  search: (q: string) => get<{ users: MiniUser[] }>(`/api/users/search?q=${encodeURIComponent(q)}`),
  saved: () => get<{ posts: Post[] }>('/api/users/saved'),
  updateProfile: (b: { fullName: string; bio: string; website: string }) =>
    patch<{ user: User }>('/api/users/me', b),
  uploadAvatar: (form: FormData) =>
    request<{ user: User }>('/api/users/me/avatar', { method: 'POST', body: form }),
}

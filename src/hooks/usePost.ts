import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from '../api'
import type { Post } from '../types'
import { useToast } from '../context/ToastContext'

/** Manages a single post's mutable state with optimistic like/save/comment. */
export function usePost(initial: Post) {
  const [post, setPost] = useState<Post>(initial)
  const toast = useToast()

  // Re-sync when the parent hands us a different post.
  useEffect(() => {
    setPost(initial)
  }, [initial])

  const toggleLike = useCallback(async () => {
    const liked = post.likedByMe
    setPost((p) => ({ ...p, likedByMe: !liked, likeCount: p.likeCount + (liked ? -1 : 1) }))
    try {
      const { post: updated } = liked ? await api.unlikePost(post.id) : await api.likePost(post.id)
      setPost((prev) => ({ ...updated, comments: prev.comments }))
    } catch {
      setPost((p) => ({ ...p, likedByMe: liked, likeCount: p.likeCount + (liked ? 1 : -1) }))
      toast('Something went wrong.')
    }
  }, [post.id, post.likedByMe, toast])

  const like = useCallback(async () => {
    if (post.likedByMe) return
    await toggleLike()
  }, [post.likedByMe, toggleLike])

  const toggleSave = useCallback(async () => {
    const saved = post.savedByMe
    setPost((p) => ({ ...p, savedByMe: !saved }))
    try {
      const { post: updated } = saved ? await api.unsavePost(post.id) : await api.savePost(post.id)
      setPost((prev) => ({ ...updated, comments: prev.comments }))
      toast(saved ? 'Removed from saved.' : 'Saved.')
    } catch {
      setPost((p) => ({ ...p, savedByMe: saved }))
      toast('Something went wrong.')
    }
  }, [post.id, post.savedByMe, toast])

  const addComment = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed) return
      try {
        const { comment } = await api.addComment(post.id, trimmed)
        setPost((p) => ({
          ...p,
          commentCount: p.commentCount + 1,
          comments: [...(p.comments ?? []), comment],
        }))
      } catch (e) {
        toast(e instanceof ApiError ? e.message : 'Could not post comment.')
      }
    },
    [post.id, toast],
  )

  const removeComment = useCallback(
    async (commentId: number) => {
      const prev = post.comments ?? []
      setPost((p) => ({
        ...p,
        commentCount: Math.max(0, p.commentCount - 1),
        comments: (p.comments ?? []).filter((c) => c.id !== commentId),
      }))
      try {
        await api.deleteComment(post.id, commentId)
      } catch {
        setPost((p) => ({ ...p, commentCount: p.commentCount + 1, comments: prev }))
        toast('Could not delete comment.')
      }
    },
    [post.id, post.comments, toast],
  )

  return { post, setPost, toggleLike, like, toggleSave, addComment, removeComment }
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../api'
import type { Post } from '../types'
import { usePost } from '../hooks/usePost'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatCount, fullDate, timeAgo } from '../lib/format'
import Avatar from './Avatar'
import CommentComposer from './CommentComposer'
import OptionsDialog from './OptionsDialog'
import Spinner from './Spinner'
import {
  BookmarkIcon,
  CloseIcon,
  CommentIcon,
  HeartIcon,
  MoreIcon,
  ShareIcon,
  TrashIcon,
} from './Icons'

interface Props {
  postId: number
  onClose: () => void
}

export default function PostModal({ postId, onClose }: Props) {
  const [loaded, setLoaded] = useState<Post | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoaded(null)
    setError(null)
    api
      .post(postId)
      .then(({ post }) => active && setLoaded(post))
      .catch((e) => active && setError(e instanceof ApiError ? e.message : 'Post not found.'))
    return () => {
      active = false
    }
  }, [postId])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 md:p-6" onClick={onClose}>
      <button className="absolute right-4 top-4 z-10 hidden text-white/90 hover:text-white md:block" onClick={onClose} aria-label="Close">
        <CloseIcon size={28} />
      </button>
      {!loaded ? (
        <div className="flex h-40 items-center justify-center">
          {error ? <p className="text-white">{error}</p> : <Spinner size={40} />}
        </div>
      ) : (
        <Inner post={loaded} onClose={onClose} />
      )}
    </div>
  )
}

function Inner({ post: initial, onClose }: { post: Post; onClose: () => void }) {
  const { post, toggleLike, like, toggleSave, addComment, removeComment } = usePost(initial)
  const { user } = useAuth()
  const toast = useToast()
  const [menuOpen, setMenuOpen] = useState(false)
  const [heartBurst, setHeartBurst] = useState(0)

  const isOwn = user?.id === post.author.id
  const canModerate = (commentAuthorId: number) => user?.id === commentAuthorId || isOwn

  function copyLink() {
    setMenuOpen(false)
    navigator.clipboard?.writeText(`${window.location.origin}/p/${post.id}`).then(
      () => toast('Link copied to clipboard.'),
      () => toast('Could not copy link.'),
    )
  }

  async function handleDelete() {
    setMenuOpen(false)
    try {
      await api.deletePost(post.id)
      toast('Post deleted.')
      onClose()
    } catch {
      toast('Could not delete post.')
    }
  }

  const menuOptions = isOwn
    ? [
        { label: 'Delete', danger: true, onClick: handleDelete },
        { label: 'Copy link', onClick: copyLink },
      ]
    : [
        { label: 'Report', danger: true, onClick: () => (setMenuOpen(false), toast('Thanks for reporting.')) },
        { label: 'Copy link', onClick: copyLink },
      ]

  return (
    <div
      className="flex h-full max-h-full w-full max-w-5xl animate-modal-in flex-col overflow-hidden bg-white md:h-auto md:max-h-[90vh] md:flex-row md:rounded-md"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Mobile top bar */}
      <div className="flex h-12 items-center gap-3 border-b border-ig-border px-3 md:hidden">
        <button onClick={onClose} aria-label="Back">
          <CloseIcon size={22} />
        </button>
        <span className="font-semibold">Post</span>
      </div>

      {/* Image */}
      <div
        className="flex shrink-0 items-center justify-center bg-black md:w-[60%]"
        onDoubleClick={() => {
          setHeartBurst((n) => n + 1)
          like()
        }}
      >
        <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden md:aspect-auto md:h-[90vh] md:max-h-[600px]">
          <img src={post.imageUrl} alt={post.caption || 'post'} className="h-full w-full object-cover md:object-contain" />
          {heartBurst > 0 && (
            <div key={heartBurst} className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <HeartIcon filled size={96} className="animate-like-pop text-white drop-shadow-lg" />
            </div>
          )}
        </div>
      </div>

      {/* Right column */}
      <div className="flex min-h-0 flex-1 flex-col md:w-[40%]">
        {/* Header */}
        <header className="hidden items-center gap-3 border-b border-ig-border px-4 py-3 md:flex">
          <Link to={`/${post.author.username}`} onClick={onClose}>
            <Avatar src={post.author.avatarUrl} username={post.author.username} size={34} />
          </Link>
          <Link to={`/${post.author.username}`} onClick={onClose} className="text-sm font-semibold hover:opacity-70">
            {post.author.username}
          </Link>
          {post.location && <span className="text-xs text-ig-muted">· {post.location}</span>}
          <button onClick={() => setMenuOpen(true)} className="ml-auto p-1" aria-label="More options">
            <MoreIcon size={22} />
          </button>
        </header>

        {/* Scrollable comments (caption first) */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {post.caption && (
            <div className="flex gap-3">
              <Link to={`/${post.author.username}`} onClick={onClose}>
                <Avatar src={post.author.avatarUrl} username={post.author.username} size={34} />
              </Link>
              <div className="text-sm">
                <span className="whitespace-pre-line">
                  <Link to={`/${post.author.username}`} onClick={onClose} className="mr-1.5 font-semibold hover:opacity-70">
                    {post.author.username}
                  </Link>
                  {post.caption}
                </span>
                <p className="mt-1 text-xs text-ig-muted">{timeAgo(post.createdAt)}</p>
              </div>
            </div>
          )}

          {(post.comments ?? []).map((c) => (
            <div key={c.id} className="group flex gap-3">
              <Link to={`/${c.author.username}`} onClick={onClose}>
                <Avatar src={c.author.avatarUrl} username={c.author.username} size={34} />
              </Link>
              <div className="flex-1 text-sm">
                <span>
                  <Link to={`/${c.author.username}`} onClick={onClose} className="mr-1.5 font-semibold hover:opacity-70">
                    {c.author.username}
                  </Link>
                  {c.text}
                </span>
                <p className="mt-1 text-xs text-ig-muted">{timeAgo(c.createdAt)}</p>
              </div>
              {canModerate(c.author.id) && (
                <button
                  onClick={() => removeComment(c.id)}
                  className="p-1 text-ig-muted opacity-0 transition group-hover:opacity-100"
                  aria-label="Delete comment"
                >
                  <TrashIcon size={16} />
                </button>
              )}
            </div>
          ))}

          {post.commentCount === 0 && !post.caption && (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <p className="text-xl font-semibold">No comments yet.</p>
              <p className="text-sm text-ig-muted">Start the conversation.</p>
            </div>
          )}
        </div>

        {/* Actions + composer */}
        <div className="border-t border-ig-border px-4 pt-2">
          <div className="flex items-center">
            <button onClick={toggleLike} className="p-1 pl-0 transition active:scale-90" aria-label="Like">
              <HeartIcon filled={post.likedByMe} size={26} className={post.likedByMe ? 'text-ig-red' : 'hover:text-ig-muted'} />
            </button>
            <span className="p-1 opacity-40">
              <CommentIcon size={26} />
            </span>
            <button onClick={copyLink} className="p-1 transition active:scale-90" aria-label="Share">
              <ShareIcon size={26} className="hover:text-ig-muted" />
            </button>
            <button onClick={toggleSave} className="ml-auto p-1 pr-0 transition active:scale-90" aria-label="Save">
              <BookmarkIcon filled={post.savedByMe} size={26} className="hover:text-ig-muted" />
            </button>
          </div>
          {post.likeCount > 0 && (
            <p className="text-sm font-semibold">{formatCount(post.likeCount)} {post.likeCount === 1 ? 'like' : 'likes'}</p>
          )}
          <p className="mb-2 mt-0.5 text-[10px] uppercase tracking-wide text-ig-muted">{fullDate(post.createdAt)}</p>
          <div className="border-t border-ig-border py-2">
            <CommentComposer onSubmit={addComment} />
          </div>
        </div>
      </div>

      {menuOpen && <OptionsDialog options={menuOptions} onClose={() => setMenuOpen(false)} />}
    </div>
  )
}

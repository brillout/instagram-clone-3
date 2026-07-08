import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Post } from '../types'
import { usePost } from '../hooks/usePost'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { api } from '../api'
import { formatCount, timeAgo } from '../lib/format'
import Avatar from './Avatar'
import CommentComposer from './CommentComposer'
import OptionsDialog from './OptionsDialog'
import {
  BookmarkIcon,
  CommentIcon,
  HeartIcon,
  MoreIcon,
  ShareIcon,
} from './Icons'

interface Props {
  post: Post
  onDeleted?: (id: number) => void
}

export default function PostCard({ post: initial, onDeleted }: Props) {
  const { post, toggleLike, like, toggleSave, addComment } = usePost(initial)
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [heartBurst, setHeartBurst] = useState(0)

  const isOwn = user?.id === post.author.id
  const captionLong = post.caption.length > 120
  const openPost = () => navigate(`/p/${post.id}`)

  function onDoubleTap() {
    setHeartBurst((n) => n + 1)
    like()
  }

  async function handleDelete() {
    setMenuOpen(false)
    try {
      await api.deletePost(post.id)
      toast('Post deleted.')
      onDeleted?.(post.id)
    } catch {
      toast('Could not delete post.')
    }
  }

  function copyLink() {
    setMenuOpen(false)
    navigator.clipboard?.writeText(`${window.location.origin}/p/${post.id}`).then(
      () => toast('Link copied to clipboard.'),
      () => toast('Could not copy link.'),
    )
  }

  const menuOptions = isOwn
    ? [
        { label: 'Delete', danger: true, onClick: handleDelete },
        { label: 'Go to post', onClick: () => (setMenuOpen(false), openPost()) },
        { label: 'Copy link', onClick: copyLink },
      ]
    : [
        { label: 'Report', danger: true, onClick: () => (setMenuOpen(false), toast('Thanks for reporting.')) },
        { label: 'Go to post', onClick: () => (setMenuOpen(false), openPost()) },
        { label: 'Copy link', onClick: copyLink },
      ]

  const previewComments = (post.comments ?? []).slice(-2)

  return (
    <article className="border-b border-ig-border pb-3 md:mb-3 md:border md:border-ig-border md:rounded-lg">
      {/* Header */}
      <header className="flex items-center gap-3 px-3 py-2.5 md:px-4">
        <Link to={`/${post.author.username}`}>
          <Avatar src={post.author.avatarUrl} username={post.author.username} size={34} ring />
        </Link>
        <div className="flex-1 leading-tight">
          <div className="flex items-center gap-1">
            <Link to={`/${post.author.username}`} className="text-sm font-semibold hover:opacity-70">
              {post.author.username}
            </Link>
            <span className="text-sm text-ig-muted">• {timeAgo(post.createdAt)}</span>
          </div>
          {post.location && <p className="text-xs text-ig-text">{post.location}</p>}
        </div>
        <button onClick={() => setMenuOpen(true)} className="p-1 text-ig-text" aria-label="More options">
          <MoreIcon size={22} />
        </button>
      </header>

      {/* Image */}
      <div
        className="relative aspect-square w-full select-none overflow-hidden bg-[#efefef]"
        onDoubleClick={onDoubleTap}
      >
        <img src={post.imageUrl} alt={post.caption || 'post'} className="h-full w-full object-cover" draggable={false} />
        {heartBurst > 0 && (
          <div key={heartBurst} className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <HeartIcon filled size={96} className="animate-like-pop text-white drop-shadow-lg" />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center px-3 pt-2 md:px-4">
        <button onClick={toggleLike} className="p-1 pl-0 transition active:scale-90" aria-label="Like">
          <HeartIcon
            filled={post.likedByMe}
            size={26}
            className={post.likedByMe ? 'text-ig-red' : 'text-ig-text hover:text-ig-muted'}
          />
        </button>
        <button onClick={openPost} className="p-1 transition active:scale-90" aria-label="Comment">
          <CommentIcon size={26} className="hover:text-ig-muted" />
        </button>
        <button onClick={copyLink} className="p-1 transition active:scale-90" aria-label="Share">
          <ShareIcon size={26} className="hover:text-ig-muted" />
        </button>
        <button onClick={toggleSave} className="ml-auto p-1 pr-0 transition active:scale-90" aria-label="Save">
          <BookmarkIcon filled={post.savedByMe} size={26} className="hover:text-ig-muted" />
        </button>
      </div>

      {/* Likes */}
      <div className="px-3 pt-1.5 md:px-4">
        {post.likeCount > 0 ? (
          <p className="text-sm font-semibold">{formatCount(post.likeCount)} {post.likeCount === 1 ? 'like' : 'likes'}</p>
        ) : (
          <p className="text-sm">
            Be the first to <button onClick={toggleLike} className="font-semibold">like this</button>
          </p>
        )}
      </div>

      {/* Caption */}
      {post.caption && (
        <div className="px-3 pt-1 text-sm md:px-4">
          <span className="whitespace-pre-line">
            <Link to={`/${post.author.username}`} className="mr-1.5 font-semibold hover:opacity-70">
              {post.author.username}
            </Link>
            {captionLong && !expanded ? (
              <>
                {post.caption.slice(0, 120)}…{' '}
                <button className="text-ig-muted" onClick={() => setExpanded(true)}>
                  more
                </button>
              </>
            ) : (
              post.caption
            )}
          </span>
        </div>
      )}

      {/* Comments */}
      <div className="px-3 md:px-4">
        {post.commentCount > previewComments.length && (
          <button onClick={openPost} className="mt-1 block text-sm text-ig-muted">
            View all {formatCount(post.commentCount)} comments
          </button>
        )}
        {previewComments.map((c) => (
          <p key={c.id} className="mt-0.5 text-sm">
            <Link to={`/${c.author.username}`} className="mr-1.5 font-semibold hover:opacity-70">
              {c.author.username}
            </Link>
            {c.text}
          </p>
        ))}
      </div>

      {/* Composer */}
      <div className="mt-2 hidden border-t border-ig-border px-4 pt-3 md:block">
        <CommentComposer onSubmit={addComment} />
      </div>

      {menuOpen && <OptionsDialog options={menuOptions} onClose={() => setMenuOpen(false)} />}
    </article>
  )
}

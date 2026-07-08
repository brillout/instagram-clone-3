import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { MiniUser } from '../types'
import Avatar from './Avatar'
import FollowButton from './FollowButton'
import { CloseIcon } from './Icons'
import Spinner from './Spinner'

interface Props {
  title: string
  load: () => Promise<MiniUser[]>
  onClose: () => void
  emptyText?: string
}

export default function UserListModal({ title, load, onClose, emptyText = 'No users yet.' }: Props) {
  const [users, setUsers] = useState<MiniUser[] | null>(null)

  useEffect(() => {
    let active = true
    load()
      .then((u) => active && setUsers(u))
      .catch(() => active && setUsers([]))
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="flex max-h-[70vh] w-full max-w-sm animate-modal-in flex-col overflow-hidden rounded-xl bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex h-11 items-center justify-center border-b border-ig-border">
          <span className="font-semibold">{title}</span>
          <button onClick={onClose} className="absolute right-3 p-1" aria-label="Close">
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {users === null ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : users.length === 0 ? (
            <p className="py-10 text-center text-sm text-ig-muted">{emptyText}</p>
          ) : (
            users.map((u) => (
              <div key={u.id} className="flex items-center gap-3 px-4 py-2">
                <Link to={`/${u.username}`} onClick={onClose}>
                  <Avatar src={u.avatarUrl} username={u.username} size={44} />
                </Link>
                <div className="min-w-0 flex-1 leading-tight">
                  <Link to={`/${u.username}`} onClick={onClose} className="block truncate text-sm font-semibold hover:opacity-70">
                    {u.username}
                  </Link>
                  <p className="truncate text-sm text-ig-muted">{u.fullName}</p>
                </div>
                {!u.isMe && (
                  <FollowButton username={u.username} initialFollowing={!!u.isFollowedByMe} />
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import type { MiniUser } from '../types'
import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'
import Avatar from './Avatar'

/** Decorative stories strip. Uses suggested accounts as story bubbles. */
export default function Stories() {
  const { user } = useAuth()
  const { openCreate } = useUI()
  const [users, setUsers] = useState<MiniUser[]>([])

  useEffect(() => {
    api
      .suggestions(12)
      .then(({ users }) => setUsers(users))
      .catch(() => setUsers([]))
  }, [])

  if (!user) return null

  return (
    <div className="no-scrollbar mb-4 flex gap-4 overflow-x-auto border-b border-ig-border bg-white px-4 py-4 md:rounded-lg md:border">
      {/* Your story */}
      <button onClick={openCreate} className="flex w-16 shrink-0 flex-col items-center gap-1">
        <div className="relative">
          <Avatar src={user.avatarUrl} username={user.username} size={56} />
          <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-ig-blue text-white">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round">
              <line x1="12" y1="6" x2="12" y2="18" />
              <line x1="6" y1="12" x2="18" y2="12" />
            </svg>
          </span>
        </div>
        <span className="w-full truncate text-center text-xs">Your story</span>
      </button>

      {users.map((u) => (
        <Link key={u.id} to={`/${u.username}`} className="flex w-16 shrink-0 flex-col items-center gap-1">
          <Avatar src={u.avatarUrl} username={u.username} size={56} ring />
          <span className="w-full truncate text-center text-xs">{u.username}</span>
        </Link>
      ))}
    </div>
  )
}

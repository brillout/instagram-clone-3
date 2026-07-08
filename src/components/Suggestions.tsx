import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import type { MiniUser } from '../types'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import FollowButton from './FollowButton'

/** The right-hand rail shown beside the feed on wide screens. */
export default function Suggestions() {
  const { user, logout } = useAuth()
  const [users, setUsers] = useState<MiniUser[]>([])

  useEffect(() => {
    api
      .suggestions(5)
      .then(({ users }) => setUsers(users))
      .catch(() => setUsers([]))
  }, [])

  if (!user) return null

  return (
    <div className="w-[320px] pt-2 text-sm">
      {/* Current user */}
      <div className="mb-5 flex items-center gap-3">
        <Link to={`/${user.username}`}>
          <Avatar src={user.avatarUrl} username={user.username} size={44} />
        </Link>
        <div className="min-w-0 flex-1 leading-tight">
          <Link to={`/${user.username}`} className="block truncate font-semibold hover:opacity-70">
            {user.username}
          </Link>
          <p className="truncate text-ig-muted">{user.fullName}</p>
        </div>
        <button onClick={() => logout()} className="text-xs font-semibold text-ig-blue hover:text-ig-text">
          Switch
        </button>
      </div>

      <div className="mb-3 flex items-center justify-between">
        <span className="font-semibold text-ig-muted">Suggested for you</span>
        <button className="text-xs font-semibold hover:opacity-60">See All</button>
      </div>

      <div className="space-y-3">
        {users.map((u) => (
          <div key={u.id} className="flex items-center gap-3">
            <Link to={`/${u.username}`}>
              <Avatar src={u.avatarUrl} username={u.username} size={40} />
            </Link>
            <div className="min-w-0 flex-1 leading-tight">
              <Link to={`/${u.username}`} className="block truncate font-semibold hover:opacity-70">
                {u.username}
              </Link>
              <p className="truncate text-xs text-ig-muted">Suggested for you</p>
            </div>
            <FollowButton username={u.username} initialFollowing={!!u.isFollowedByMe} variant="compact" />
          </div>
        ))}
        {users.length === 0 && <p className="text-ig-muted">No suggestions right now.</p>}
      </div>

      <footer className="mt-6 space-y-3 text-xs text-[#c7c7c7]">
        <p className="leading-4">
          About · Help · Press · API · Jobs · Privacy · Terms · Locations · Language
        </p>
        <p>© 2026 INSTAGRAM CLONE</p>
      </footer>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import type { MiniUser } from '../types'
import Avatar from './Avatar'
import { CloseIcon, SearchIcon } from './Icons'

interface Props {
  onClose: () => void
}

export default function SearchPanel({ onClose }: Props) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<MiniUser[]>([])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    const q = query.trim()
    if (!q) {
      setResults([])
      setLoading(false)
      return
    }
    setLoading(true)
    const t = setTimeout(() => {
      api
        .search(q)
        .then(({ users }) => setResults(users))
        .catch(() => setResults([]))
        .finally(() => setLoading(false))
    }, 250)
    return () => clearTimeout(t)
  }, [query])

  function go(username: string) {
    onClose()
    navigate(`/${username}`)
  }

  return (
    <>
      <div className="fixed inset-0 z-30" onClick={onClose} />
      <div className="fixed inset-y-0 left-0 z-40 flex w-full flex-col rounded-r-2xl border-r border-ig-border bg-white shadow-2xl md:left-[72px] md:w-[397px]">
        <div className="border-b border-ig-border px-6 pb-6 pt-8">
          <div className="mb-9 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Search</h2>
            <button className="p-1 md:hidden" onClick={onClose} aria-label="Close">
              <CloseIcon size={22} />
            </button>
          </div>
          <div className="relative">
            <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ig-muted" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="w-full rounded-lg bg-[#efefef] py-2 pl-9 pr-8 text-sm placeholder:text-ig-muted focus:outline-none"
            />
            {query && (
              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ig-muted"
                onClick={() => setQuery('')}
                aria-label="Clear"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#c7c7c7] text-white">
                  <CloseIcon size={10} strokeWidth={3} />
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {loading && <p className="px-6 py-4 text-sm text-ig-muted">Searching…</p>}
          {!loading && query && results.length === 0 && (
            <p className="px-6 py-4 text-sm text-ig-muted">No results found.</p>
          )}
          {!loading && !query && (
            <p className="px-6 py-4 text-sm text-ig-muted">Search for people by name or username.</p>
          )}
          {results.map((u) => (
            <button
              key={u.id}
              onClick={() => go(u.username)}
              className="flex w-full items-center gap-3 px-6 py-2 text-left hover:bg-[#fafafa]"
            >
              <Avatar src={u.avatarUrl} username={u.username} size={44} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{u.username}</p>
                <p className="truncate text-sm text-ig-muted">{u.fullName}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

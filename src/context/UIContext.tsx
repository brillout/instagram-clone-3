import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Post } from '../types'
import CreatePostModal from '../components/CreatePostModal'
import SearchPanel from '../components/SearchPanel'
import { useToast } from './ToastContext'

interface UIContextValue {
  openCreate: () => void
  openSearch: () => void
  closeSearch: () => void
  searchOpen: boolean
  /** Increments whenever new content is created, so feeds can refetch. */
  feedVersion: number
}

const UIContext = createContext<UIContextValue | null>(null)

export function UIProvider({ children }: { children: ReactNode }) {
  const [createOpen, setCreateOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [feedVersion, setFeedVersion] = useState(0)
  const navigate = useNavigate()
  const toast = useToast()

  const openCreate = useCallback(() => {
    setSearchOpen(false)
    setCreateOpen(true)
  }, [])

  const openSearch = useCallback(() => setSearchOpen((v) => !v), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])

  const onCreated = useCallback(
    (post: Post) => {
      setCreateOpen(false)
      setFeedVersion((v) => v + 1)
      toast('Your post has been shared.')
      navigate(`/p/${post.id}`)
    },
    [navigate, toast],
  )

  const value = useMemo<UIContextValue>(
    () => ({ openCreate, openSearch, closeSearch, searchOpen, feedVersion }),
    [openCreate, openSearch, closeSearch, searchOpen, feedVersion],
  )

  return (
    <UIContext.Provider value={value}>
      {children}
      {searchOpen && <SearchPanel onClose={closeSearch} />}
      {createOpen && <CreatePostModal onClose={() => setCreateOpen(false)} onCreated={onCreated} />}
    </UIContext.Provider>
  )
}

export function useUI(): UIContextValue {
  const ctx = useContext(UIContext)
  if (!ctx) throw new Error('useUI must be used within UIProvider')
  return ctx
}

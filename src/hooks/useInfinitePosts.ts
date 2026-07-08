import { useCallback, useEffect, useRef, useState } from 'react'
import type { Paginated, Post } from '../types'

/**
 * Cursor-based infinite loader for post lists. Guards against concurrent loads
 * and de-duplicates by id, so overlapping page fetches (or React StrictMode's
 * double-invoked effects) can never produce duplicate keys.
 */
export function useInfinitePosts(
  fetchPage: (page: number) => Promise<Paginated<Post>>,
  resetKey: unknown = null,
) {
  const [posts, setPosts] = useState<Post[]>([])
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(true)
  const pageRef = useRef(0)
  const loadingRef = useRef(false)
  const doneRef = useRef(false)

  const loadMore = useCallback(async () => {
    if (loadingRef.current || doneRef.current) return
    loadingRef.current = true
    const next = pageRef.current + 1
    try {
      const data = await fetchPage(next)
      pageRef.current = next
      setPosts((prev) => {
        const seen = new Set(prev.map((p) => p.id))
        return [...prev, ...data.posts.filter((p) => !seen.has(p.id))]
      })
      if (!data.hasMore) {
        doneRef.current = true
        setHasMore(false)
      }
    } catch {
      doneRef.current = true
      setHasMore(false)
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [fetchPage])

  useEffect(() => {
    pageRef.current = 0
    loadingRef.current = false
    doneRef.current = false
    setPosts([])
    setHasMore(true)
    setLoading(true)
    loadMore()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey])

  return { posts, setPosts, hasMore, loading, loadMore }
}

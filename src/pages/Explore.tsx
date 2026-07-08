import { useEffect, useRef } from 'react'
import { api } from '../api'
import { useInfinitePosts } from '../hooks/useInfinitePosts'
import PostGrid from '../components/PostGrid'
import Spinner, { FullSpinner } from '../components/Spinner'

export default function Explore() {
  const { posts, hasMore, loading, loadMore } = useInfinitePosts(api.explore)
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => entries[0].isIntersecting && loadMore(),
      { rootMargin: '800px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loadMore])

  return (
    <div className="mx-auto max-w-[975px] px-0.5 py-0 md:px-4 md:py-6">
      {loading && posts.length === 0 ? <FullSpinner /> : <PostGrid posts={posts} />}
      <div ref={sentinel} className="h-10" />
      {!loading && hasMore && posts.length > 0 && (
        <div className="flex justify-center py-4">
          <Spinner />
        </div>
      )}
    </div>
  )
}

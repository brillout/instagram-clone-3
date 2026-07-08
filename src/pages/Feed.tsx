import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useUI } from '../context/UIContext'
import { useInfinitePosts } from '../hooks/useInfinitePosts'
import PostCard from '../components/PostCard'
import Stories from '../components/Stories'
import Suggestions from '../components/Suggestions'
import Spinner, { FullSpinner } from '../components/Spinner'

export default function Feed() {
  const { feedVersion } = useUI()
  const { posts, setPosts, hasMore, loading, loadMore } = useInfinitePosts(api.feed, feedVersion)
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => entries[0].isIntersecting && loadMore(),
      { rootMargin: '600px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loadMore])

  return (
    <div className="mx-auto flex max-w-[975px] justify-center gap-8 px-0 py-0 md:px-4 md:py-6">
      <div className="w-full max-w-[470px]">
        <Stories />

        {loading && posts.length === 0 ? (
          <FullSpinner />
        ) : posts.length === 0 ? (
          <EmptyFeed />
        ) : (
          <div>
            {posts.map((p) => (
              <PostCard key={p.id} post={p} onDeleted={(id) => setPosts((ps) => ps.filter((x) => x.id !== id))} />
            ))}
          </div>
        )}

        <div ref={sentinel} className="h-10" />
        {!loading && hasMore && posts.length > 0 && (
          <div className="flex justify-center py-4">
            <Spinner />
          </div>
        )}
        {!hasMore && posts.length > 0 && (
          <p className="py-8 text-center text-sm text-ig-muted">You&apos;re all caught up ✨</p>
        )}
      </div>

      <aside className="sticky top-6 hidden h-fit xl:block">
        <Suggestions />
      </aside>
    </div>
  )
}

function EmptyFeed() {
  return (
    <div className="rounded-lg border border-ig-border bg-white px-6 py-12 text-center">
      <h2 className="text-lg font-semibold">Welcome to Instagram</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm text-ig-muted">
        When you follow people, their posts will show up here. Discover accounts to follow on Explore.
      </p>
      <Link to="/explore" className="btn-primary mt-5 inline-block">
        Explore posts
      </Link>
    </div>
  )
}

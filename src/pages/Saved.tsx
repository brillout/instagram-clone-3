import { useEffect, useState } from 'react'
import { api } from '../api'
import type { Post } from '../types'
import PostGrid from '../components/PostGrid'
import { FullSpinner } from '../components/Spinner'
import { BookmarkIcon } from '../components/Icons'

export default function Saved() {
  const [posts, setPosts] = useState<Post[] | null>(null)

  useEffect(() => {
    api.saved().then(({ posts }) => setPosts(posts)).catch(() => setPosts([]))
  }, [])

  return (
    <div className="mx-auto max-w-[935px] px-4 py-6 md:py-10">
      <div className="mb-6 border-b border-ig-border pb-4">
        <h1 className="text-xl font-semibold">Saved</h1>
        <p className="mt-1 text-sm text-ig-muted">Only you can see what you&apos;ve saved.</p>
      </div>

      {posts === null ? (
        <FullSpinner />
      ) : posts.length > 0 ? (
        <PostGrid posts={posts} />
      ) : (
        <div className="flex flex-col items-center py-16 text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-ig-text">
            <BookmarkIcon size={30} />
          </div>
          <h3 className="text-2xl font-light">No saved posts yet</h3>
          <p className="mt-2 max-w-xs text-sm text-ig-muted">Tap the bookmark icon on any post to save it here.</p>
        </div>
      )}
    </div>
  )
}

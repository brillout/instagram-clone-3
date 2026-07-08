import { Link } from 'react-router-dom'
import type { Post } from '../types'
import { formatCount } from '../lib/format'
import { CommentIcon, HeartIcon } from './Icons'

export default function PostGrid({ posts }: { posts: Post[] }) {
  return (
    <div className="grid grid-cols-3 gap-1 md:gap-1.5">
      {posts.map((post) => (
        <Link
          key={post.id}
          to={`/p/${post.id}`}
          className="group relative aspect-square overflow-hidden bg-[#efefef]"
        >
          <img src={post.imageUrl} alt={post.caption || 'post'} className="h-full w-full object-cover" loading="lazy" />
          <div className="absolute inset-0 hidden items-center justify-center gap-6 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 md:flex">
            <span className="flex items-center gap-1.5 font-semibold text-white">
              <HeartIcon filled size={20} /> {formatCount(post.likeCount)}
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-white">
              <CommentIcon size={20} className="text-white" /> {formatCount(post.commentCount)}
            </span>
          </div>
        </Link>
      ))}
    </div>
  )
}

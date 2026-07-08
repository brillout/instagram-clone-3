import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, ApiError } from '../api'
import type { Post, User } from '../types'
import { formatCount } from '../lib/format'
import Avatar from './../components/Avatar'
import FollowButton from '../components/FollowButton'
import PostGrid from '../components/PostGrid'
import UserListModal from '../components/UserListModal'
import { FullSpinner } from '../components/Spinner'
import { GridIcon, SettingsIcon, TaggedIcon, BookmarkIcon, CreateIcon } from '../components/Icons'

type Tab = 'posts' | 'saved' | 'tagged'

export default function Profile() {
  const { username = '' } = useParams()
  const [user, setUser] = useState<User | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [saved, setSaved] = useState<Post[] | null>(null)
  const [tab, setTab] = useState<Tab>('posts')
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [modal, setModal] = useState<'followers' | 'following' | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setNotFound(false)
    setTab('posts')
    setSaved(null)
    Promise.all([api.user(username), api.userPosts(username)])
      .then(([u, p]) => {
        if (!active) return
        setUser(u.user)
        setPosts(p.posts)
      })
      .catch((e) => {
        if (!active) return
        if (e instanceof ApiError && e.status === 404) setNotFound(true)
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [username])

  useEffect(() => {
    if (tab === 'saved' && saved === null && user?.isMe) {
      api.saved().then(({ posts }) => setSaved(posts)).catch(() => setSaved([]))
    }
  }, [tab, saved, user])

  if (loading) return <FullSpinner />
  if (notFound || !user)
    return (
      <div className="py-20 text-center">
        <h2 className="text-2xl font-semibold">Sorry, this page isn&apos;t available.</h2>
        <p className="mt-2 text-sm text-ig-muted">The link you followed may be broken, or the page may have been removed.</p>
        <Link to="/" className="link-blue mt-4 inline-block">
          Go back to Instagram
        </Link>
      </div>
    )

  const onFollowChange = (following: boolean) =>
    setUser((u) => (u ? { ...u, isFollowedByMe: following, followerCount: u.followerCount + (following ? 1 : -1) } : u))

  const gridPosts = tab === 'saved' ? saved ?? [] : tab === 'tagged' ? [] : posts

  return (
    <div className="mx-auto max-w-[935px] px-4 pb-10 pt-4 md:pt-8">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-6 md:mb-11 md:flex-row md:gap-0">
        <div className="flex justify-center md:w-[290px] md:shrink-0 md:justify-center">
          <Avatar src={user.avatarUrl} username={user.username} size={150} className="h-[77px] w-[77px] md:h-[150px] md:w-[150px]" />
        </div>

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-normal">{user.username}</h1>
            {user.isMe ? (
              <>
                <Link to="/accounts/edit" className="btn-secondary">
                  Edit profile
                </Link>
                <Link to="/accounts/edit" aria-label="Settings" className="p-1">
                  <SettingsIcon size={24} />
                </Link>
              </>
            ) : (
              <>
                <FollowButton username={user.username} initialFollowing={user.isFollowedByMe} onChange={onFollowChange} />
                <button className="btn-secondary">Message</button>
              </>
            )}
          </div>

          {/* Stats — desktop */}
          <div className="mt-5 hidden gap-10 md:flex">
            <span className="text-base">
              <b>{formatCount(user.postCount)}</b> posts
            </span>
            <button onClick={() => setModal('followers')} className="text-base hover:opacity-70">
              <b>{formatCount(user.followerCount)}</b> followers
            </button>
            <button onClick={() => setModal('following')} className="text-base hover:opacity-70">
              <b>{formatCount(user.followingCount)}</b> following
            </button>
          </div>

          {/* Name + bio */}
          <div className="mt-4 hidden md:block">
            <Bio user={user} />
          </div>
        </div>
      </header>

      {/* Name + bio (mobile) */}
      <div className="mb-4 md:hidden">
        <Bio user={user} />
      </div>

      {/* Stats bar — mobile */}
      <div className="mb-2 grid grid-cols-3 border-y border-ig-border py-2.5 text-center text-sm md:hidden">
        <div>
          <b className="block">{formatCount(user.postCount)}</b>
          <span className="text-ig-muted">posts</span>
        </div>
        <button onClick={() => setModal('followers')}>
          <b className="block">{formatCount(user.followerCount)}</b>
          <span className="text-ig-muted">followers</span>
        </button>
        <button onClick={() => setModal('following')}>
          <b className="block">{formatCount(user.followingCount)}</b>
          <span className="text-ig-muted">following</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex justify-center gap-12 border-t border-ig-border md:gap-14">
        <TabButton active={tab === 'posts'} onClick={() => setTab('posts')} icon={<GridIcon size={12} />} label="POSTS" />
        {user.isMe && (
          <TabButton active={tab === 'saved'} onClick={() => setTab('saved')} icon={<BookmarkIcon size={12} />} label="SAVED" />
        )}
        <TabButton active={tab === 'tagged'} onClick={() => setTab('tagged')} icon={<TaggedIcon size={12} />} label="TAGGED" />
      </div>

      {/* Grid */}
      <div className="mt-1.5">
        {tab === 'saved' && saved === null ? (
          <FullSpinner />
        ) : gridPosts.length > 0 ? (
          <PostGrid posts={gridPosts} />
        ) : (
          <EmptyState tab={tab} isMe={user.isMe} />
        )}
      </div>

      {modal && (
        <UserListModal
          title={modal === 'followers' ? 'Followers' : 'Following'}
          onClose={() => setModal(null)}
          load={() =>
            (modal === 'followers' ? api.followers(username) : api.following(username)).then((r) => r.users)
          }
          emptyText={modal === 'followers' ? 'No followers yet.' : 'Not following anyone yet.'}
        />
      )}
    </div>
  )
}

function Bio({ user }: { user: User }) {
  return (
    <div className="text-sm">
      {user.fullName && <p className="font-semibold">{user.fullName}</p>}
      {user.bio && <p className="whitespace-pre-line">{user.bio}</p>}
      {user.website && (
        <a
          href={user.website.startsWith('http') ? user.website : `https://${user.website}`}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-[#00376b]"
        >
          {user.website.replace(/^https?:\/\//, '')}
        </a>
      )}
    </div>
  )
}

function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`-mt-px flex items-center gap-1.5 border-t py-4 text-xs font-semibold tracking-wider transition-colors ${
        active ? 'border-ig-text text-ig-text' : 'border-transparent text-ig-muted'
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}

function EmptyState({ tab, isMe }: { tab: Tab; isMe: boolean }) {
  if (tab === 'saved')
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-ig-text">
          <BookmarkIcon size={30} />
        </div>
        <h3 className="text-2xl font-light">Save</h3>
        <p className="mt-2 max-w-xs text-sm text-ig-muted">Save photos that you want to see again.</p>
      </div>
    )
  if (tab === 'tagged')
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-ig-text">
          <TaggedIcon size={30} />
        </div>
        <h3 className="text-2xl font-light">Photos of you</h3>
        <p className="mt-2 max-w-xs text-sm text-ig-muted">When people tag you in photos, they&apos;ll appear here.</p>
      </div>
    )
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-ig-text">
        <CreateIcon size={30} />
      </div>
      <h3 className="text-2xl font-light">{isMe ? 'Share Photos' : 'No Posts Yet'}</h3>
      {isMe && <p className="mt-2 max-w-xs text-sm text-ig-muted">When you share photos, they will appear on your profile.</p>}
    </div>
  )
}

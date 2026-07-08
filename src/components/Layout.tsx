import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'
import Avatar from './Avatar'
import {
  BookmarkIcon,
  CreateIcon,
  ExploreIcon,
  HeartIcon,
  HomeIcon,
  MenuIcon,
  MessageIcon,
  ReelsIcon,
  SearchIcon,
  SettingsIcon,
} from './Icons'
import type { ReactNode } from 'react'

interface NavButtonProps {
  icon: ReactNode
  label: string
  active?: boolean
  collapsed: boolean
  onClick?: () => void
  to?: string
}

function NavRow({ icon, label, active, collapsed, onClick, to }: NavButtonProps) {
  const cls = `flex items-center gap-4 rounded-lg p-3 my-0.5 transition hover:bg-[#fafafa] active:scale-[0.97] ${
    active ? 'font-bold' : 'font-normal'
  }`
  const content = (
    <>
      <span className="shrink-0">{icon}</span>
      <span className={`text-base ${collapsed ? 'hidden' : 'hidden xl:inline'}`}>{label}</span>
    </>
  )
  if (to) {
    return (
      <Link to={to} className={cls}>
        {content}
      </Link>
    )
  }
  return (
    <button onClick={onClick} className={`${cls} w-full text-left`}>
      {content}
    </button>
  )
}

function MoreMenu({ collapsed }: { collapsed: boolean }) {
  const [open, setOpen] = useState(false)
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  return (
    <div className="relative" ref={ref}>
      {open && (
        <div className="absolute bottom-14 left-0 w-60 animate-modal-in overflow-hidden rounded-2xl bg-white shadow-[0_0_20px_rgba(0,0,0,0.15)]">
          <button
            onClick={() => {
              setOpen(false)
              navigate('/accounts/edit')
            }}
            className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-[#fafafa]"
          >
            <SettingsIcon size={18} /> Settings
          </button>
          <button
            onClick={() => {
              setOpen(false)
              navigate('/saved')
            }}
            className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-[#fafafa]"
          >
            <BookmarkIcon size={18} /> Saved
          </button>
          <div className="h-px bg-ig-border" />
          <button
            onClick={async () => {
              setOpen(false)
              await logout()
              navigate('/login')
            }}
            className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-[#fafafa]"
          >
            Log out
          </button>
        </div>
      )}
      <NavRow
        collapsed={collapsed}
        icon={<MenuIcon size={26} />}
        label="More"
        onClick={() => setOpen((v) => !v)}
      />
      {open && collapsed && <span className="sr-only">{user?.username}</span>}
    </div>
  )
}

export default function Layout() {
  const { user } = useAuth()
  const { openSearch, openCreate, searchOpen } = useUI()
  const location = useLocation()
  const path = location.pathname
  const collapsed = searchOpen
  const profilePath = user ? `/${user.username}` : '/login'

  return (
    <div className="min-h-screen bg-white">
      {/* ---------- Desktop sidebar ---------- */}
      <aside
        className={`fixed inset-y-0 left-0 z-20 hidden flex-col border-r border-ig-border bg-white px-3 py-5 md:flex md:w-[72px] ${
          collapsed ? '' : 'xl:w-[245px]'
        }`}
      >
        <Link to="/" className="mb-8 mt-3 px-2">
          <span className={`font-logo text-[28px] leading-none ${collapsed ? 'hidden' : 'hidden xl:inline'}`}>
            Instagram
          </span>
          <span className={`${collapsed ? 'inline' : 'inline xl:hidden'}`}>
            <InstagramGlyph />
          </span>
        </Link>

        <nav className="flex-1">
          <NavRow collapsed={collapsed} to="/" active={path === '/'} label="Home" icon={<HomeIcon filled={path === '/'} size={26} />} />
          <NavRow collapsed={collapsed} onClick={openSearch} active={searchOpen} label="Search" icon={<SearchIcon size={26} strokeWidth={searchOpen ? 2.4 : 2} />} />
          <NavRow collapsed={collapsed} to="/explore" active={path.startsWith('/explore')} label="Explore" icon={<ExploreIcon filled={path.startsWith('/explore')} size={26} />} />
          <NavRow collapsed={collapsed} to="/explore" label="Reels" icon={<ReelsIcon size={26} />} />
          <NavRow collapsed={collapsed} to="/" label="Messages" icon={<MessageIcon size={26} />} />
          <NavRow collapsed={collapsed} to="/" label="Notifications" icon={<HeartIcon size={26} />} />
          <NavRow collapsed={collapsed} onClick={openCreate} label="Create" icon={<CreateIcon size={26} />} />
          <NavRow
            collapsed={collapsed}
            to={profilePath}
            active={path === profilePath}
            label="Profile"
            icon={
              <span className={path === profilePath ? 'rounded-full ring-2 ring-ig-text' : ''}>
                <Avatar src={user?.avatarUrl} username={user?.username ?? '?'} size={26} />
              </span>
            }
          />
        </nav>

        <MoreMenu collapsed={collapsed} />
      </aside>

      {/* ---------- Mobile top bar ---------- */}
      <header className="fixed inset-x-0 top-0 z-20 flex h-12 items-center justify-between border-b border-ig-border bg-white px-4 md:hidden">
        <Link to="/" className="font-logo text-[26px] leading-none">
          Instagram
        </Link>
        <div className="flex items-center gap-5">
          <button onClick={openCreate} aria-label="Create">
            <CreateIcon size={24} />
          </button>
          <button aria-label="Notifications">
            <HeartIcon size={24} />
          </button>
        </div>
      </header>

      {/* ---------- Mobile bottom nav ---------- */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex h-12 items-center justify-around border-t border-ig-border bg-white md:hidden">
        <Link to="/" aria-label="Home">
          <HomeIcon filled={path === '/'} size={26} />
        </Link>
        <button onClick={openSearch} aria-label="Search">
          <SearchIcon size={26} />
        </button>
        <button onClick={openCreate} aria-label="Create">
          <CreateIcon size={26} />
        </button>
        <Link to="/explore" aria-label="Explore">
          <ExploreIcon filled={path.startsWith('/explore')} size={26} />
        </Link>
        <Link to={profilePath} aria-label="Profile">
          <span className={path === profilePath ? 'rounded-full ring-2 ring-ig-text' : ''}>
            <Avatar src={user?.avatarUrl} username={user?.username ?? '?'} size={26} />
          </span>
        </Link>
      </nav>

      {/* ---------- Main content ---------- */}
      <main className="pb-14 pt-12 md:pb-0 md:pt-0 md:pl-[72px] xl:pl-[245px]">
        <Outlet />
      </main>
    </div>
  )
}

function InstagramGlyph() {
  return (
    <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

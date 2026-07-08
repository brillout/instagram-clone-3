interface IconProps {
  size?: number
  className?: string
  strokeWidth?: number
}

const base = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  className,
  'aria-hidden': true,
})

export function HomeIcon({ size = 24, className, filled = false }: IconProps & { filled?: boolean }) {
  return filled ? (
    <svg {...base(size, className)} fill="currentColor">
      <path d="M12 2.1 1 12h3v9h6v-6h4v6h6v-9h3z" />
    </svg>
  ) : (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
      <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
    </svg>
  )
}

export function SearchIcon({ size = 24, className, strokeWidth = 2 }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <line x1="16.5" y1="16.5" x2="21" y2="21" />
    </svg>
  )
}

export function ExploreIcon({ size = 24, className, filled = false }: IconProps & { filled?: boolean }) {
  return filled ? (
    <svg {...base(size, className)} fill="currentColor">
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm3.8 6.2-2.2 5.4a1 1 0 0 1-.55.55L7.65 16.4a.4.4 0 0 1-.52-.52l2.25-5.42a1 1 0 0 1 .55-.55l5.35-2.25a.4.4 0 0 1 .52.54zM12 10.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z" />
    </svg>
  ) : (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.2,7.8 13.9,13.9 7.8,16.2 10.1,10.1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function ReelsIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round">
      <rect x="2.5" y="2.5" width="19" height="19" rx="4.5" />
      <line x1="8" y1="2.7" x2="10.5" y2="8" />
      <line x1="14" y1="2.7" x2="16.5" y2="8" />
      <line x1="2.7" y1="8" x2="21.3" y2="8" />
      <path d="M10 11.5v5l4.5-2.5z" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function MessageIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinejoin="round" strokeLinecap="round">
      <path d="M22 12a10 10 0 1 0-4.5 8.3L22 22l-1.2-4A9.9 9.9 0 0 0 22 12z" />
      <path d="m7 13 3-3.2 3 2 3.5-3.6-3 6-3-2z" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function HeartIcon({ size = 24, className, filled = false, strokeWidth = 2 }: IconProps & { filled?: boolean }) {
  return filled ? (
    <svg {...base(size, className)} fill="currentColor">
      <path d="M12 21s-8.5-5.3-11-10.2C-0.3 6.9 1.9 3.5 5.5 3.5c2 0 3.6 1.1 4.5 2.6.9-1.5 2.5-2.6 4.5-2.6 3.6 0 5.8 3.4 4.5 7.3C20.5 15.7 12 21 12 21z" />
    </svg>
  ) : (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round">
      <path d="M12 20.3s-7.7-4.8-10-9.2C.3 7.9 2.2 4.8 5.4 4.8c1.9 0 3.4 1 4.6 2.6C11.2 5.8 12.7 4.8 14.6 4.8c3.2 0 5.1 3.1 3.4 6.3-2.3 4.4-10 9.2-10 9.2z" />
    </svg>
  )
}

export function CommentIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      <path d="M20.7 12A8.7 8.7 0 1 1 12 3.3a8.7 8.7 0 0 1 8.7 8.7z" transform="translate(0 -0.3)" />
      <path d="M3.5 20.5 5 16.8" />
    </svg>
  )
}

export function ShareIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      <path d="M22 3 11 14" />
      <path d="M22 3 15 21l-4-7-7-4z" />
    </svg>
  )
}

export function BookmarkIcon({ size = 24, className, filled = false }: IconProps & { filled?: boolean }) {
  return filled ? (
    <svg {...base(size, className)} fill="currentColor">
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.4L5 21V4a1 1 0 0 1 1-1z" />
    </svg>
  ) : (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.4L5 21V4a1 1 0 0 1 1-1z" />
    </svg>
  )
}

export function CreateIcon({ size = 24, className, filled = false }: IconProps & { filled?: boolean }) {
  return (
    <svg {...base(size, className)} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <line x1="12" y1="8" x2="12" y2="16" stroke={filled ? 'white' : 'currentColor'} />
      <line x1="8" y1="12" x2="16" y2="12" stroke={filled ? 'white' : 'currentColor'} />
    </svg>
  )
}

export function MenuIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <line x1="3" y1="7" x2="21" y2="7" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="17" x2="15" y2="17" />
    </svg>
  )
}

export function MoreIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="currentColor">
      <circle cx="5" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="19" cy="12" r="1.6" />
    </svg>
  )
}

export function CloseIcon({ size = 24, className, strokeWidth = 2 }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round">
      <line x1="5" y1="5" x2="19" y2="19" />
      <line x1="19" y1="5" x2="5" y2="19" />
    </svg>
  )
}

export function BackIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12,5 5,12 12,19" />
    </svg>
  )
}

export function ChevronRight({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9,6 15,12 9,18" />
    </svg>
  )
}

export function GridIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={1.6}>
      <rect x="3" y="3" width="18" height="18" />
      <line x1="9" y1="3" x2="9" y2="21" />
      <line x1="15" y1="3" x2="15" y2="21" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <line x1="3" y1="15" x2="21" y2="15" />
    </svg>
  )
}

export function TaggedIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round">
      <path d="M3 5h18v14H3z" />
      <path d="M12 8.5 15 12H9z" transform="rotate(180 12 10.2)" />
      <circle cx="12" cy="9.5" r="1.8" />
      <path d="M8 15c.6-2 2-3 4-3s3.4 1 4 3" />
    </svg>
  )
}

export function EmojiIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <circle cx="8.5" cy="10" r="0.4" fill="currentColor" />
      <circle cx="15.5" cy="10" r="0.4" fill="currentColor" />
      <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0" />
    </svg>
  )
}

export function VerifiedIcon({ size = 12, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="#0095f6"
        d="M12 1.5 14.6 4l3.6-.4 1.3 3.4 3.4 1.3-.4 3.6L24 12l-1.9 2.6.4 3.6-3.4 1.3-1.3 3.4-3.6-.4L12 22.5 9.4 20l-3.6.4-1.3-3.4L1.1 15.7l.4-3.6L0 12l1.5-2.6-.4-3.6 3.4-1.3L5.8 1.1l3.6.4z"
      />
      <polyline points="7.5,12.3 10.5,15.2 16.5,9" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function SettingsIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={1.6}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" strokeLinecap="round" />
    </svg>
  )
}

export function TrashIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3,6 5,6 21,6" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  )
}

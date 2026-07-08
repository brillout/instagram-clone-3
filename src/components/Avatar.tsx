import { useState } from 'react'

interface AvatarProps {
  src?: string | null
  username: string
  size?: number
  ring?: boolean
  className?: string
}

const GRADIENTS = [
  'from-pink-500 to-rose-500',
  'from-violet-500 to-indigo-500',
  'from-amber-400 to-orange-500',
  'from-teal-400 to-cyan-500',
  'from-fuchsia-500 to-purple-600',
  'from-sky-400 to-blue-600',
]

function gradientFor(name: string): string {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return GRADIENTS[h % GRADIENTS.length]
}

/** Circular avatar. Falls back to an initial-on-gradient when no image loads. */
export default function Avatar({ src, username, size = 40, ring = false, className = '' }: AvatarProps) {
  const [errored, setErrored] = useState(false)
  const showImage = src && !errored

  const inner = showImage ? (
    <img
      src={src}
      alt={username}
      width={size}
      height={size}
      onError={() => setErrored(true)}
      className="h-full w-full rounded-full object-cover bg-[#efefef]"
    />
  ) : (
    <div
      className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br ${gradientFor(
        username,
      )} font-semibold text-white`}
      style={{ fontSize: size * 0.42 }}
    >
      {username.charAt(0).toUpperCase()}
    </div>
  )

  if (ring) {
    return (
      <div className="story-ring rounded-full p-[2px]" style={{ width: size + 6, height: size + 6 }}>
        <div className="rounded-full bg-white p-[2px]" style={{ width: size + 2, height: size + 2 }}>
          <div style={{ width: size, height: size }} className={className}>
            {inner}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ width: size, height: size }} className={`shrink-0 ${className}`}>
      {inner}
    </div>
  )
}

import { useState } from 'react'
import { api } from '../api'
import { useToast } from '../context/ToastContext'

interface Props {
  username: string
  initialFollowing: boolean
  variant?: 'default' | 'compact' | 'wide'
  onChange?: (following: boolean) => void
}

export default function FollowButton({ username, initialFollowing, variant = 'default', onChange }: Props) {
  const [following, setFollowing] = useState(initialFollowing)
  const [busy, setBusy] = useState(false)
  const toast = useToast()

  async function toggle() {
    if (busy) return
    setBusy(true)
    const next = !following
    setFollowing(next)
    try {
      if (next) await api.follow(username)
      else await api.unfollow(username)
      onChange?.(next)
    } catch {
      setFollowing(!next)
      toast('Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  if (variant === 'compact') {
    return (
      <button
        onClick={toggle}
        disabled={busy}
        className={`text-xs font-semibold disabled:opacity-50 ${
          following ? 'text-ig-text' : 'text-ig-blue hover:text-ig-text'
        }`}
      >
        {following ? 'Following' : 'Follow'}
      </button>
    )
  }

  const wide = variant === 'wide' ? 'w-full justify-center' : ''
  return (
    <button
      onClick={toggle}
      disabled={busy}
      className={`flex items-center rounded-lg px-4 py-1.5 text-sm font-semibold transition disabled:opacity-50 ${wide} ${
        following ? 'bg-[#efefef] text-ig-text hover:bg-[#dbdbdb]' : 'bg-ig-blue text-white hover:bg-[#1877f2]'
      }`}
    >
      {following ? 'Following' : 'Follow'}
    </button>
  )
}

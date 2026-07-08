import { useRef, useState } from 'react'
import { EmojiIcon } from './Icons'

const QUICK_EMOJIS = ['❤️', '🙌', '🔥', '👏', '😢', '😍', '😮', '😂', '🎉', '💯', '✨', '👍']

interface Props {
  onSubmit: (text: string) => void | Promise<void>
  autoFocus?: boolean
  className?: string
}

export default function CommentComposer({ onSubmit, autoFocus, className = '' }: Props) {
  const [text, setText] = useState('')
  const [showEmoji, setShowEmoji] = useState(false)
  const [busy, setBusy] = useState(false)
  // Synchronous lock: a ref updates immediately, so two submit events fired
  // in the same tick (e.g. Enter + click) can't both pass the guard.
  const submitting = useRef(false)

  async function submit() {
    const value = text.trim()
    if (!value || submitting.current) return
    submitting.current = true
    setBusy(true)
    try {
      await onSubmit(value)
      setText('')
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  return (
    <form
      className={`relative flex items-center gap-2 ${className}`}
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      {showEmoji && (
        <div className="absolute bottom-full left-0 mb-2 flex flex-wrap gap-1 rounded-xl border border-ig-border bg-white p-2 shadow-lg">
          {QUICK_EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              className="rounded p-1 text-lg hover:bg-[#fafafa]"
              onClick={() => {
                setText((t) => t + e)
                setShowEmoji(false)
              }}
            >
              {e}
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        className="shrink-0 text-ig-text"
        onClick={() => setShowEmoji((v) => !v)}
        aria-label="Emoji"
      >
        <EmojiIcon size={24} />
      </button>
      <input
        value={text}
        autoFocus={autoFocus}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add a comment…"
        className="flex-1 bg-transparent text-sm placeholder:text-ig-muted focus:outline-none"
      />
      <button
        type="submit"
        disabled={!text.trim() || busy}
        className="shrink-0 text-sm font-semibold text-ig-blue disabled:opacity-40"
      >
        Post
      </button>
    </form>
  )
}

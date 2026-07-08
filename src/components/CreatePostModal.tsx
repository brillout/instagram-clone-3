import { useRef, useState } from 'react'
import { api, ApiError } from '../api'
import type { Post } from '../types'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import { CloseIcon, CreateIcon, BackIcon } from './Icons'

interface Props {
  onClose: () => void
  onCreated: (post: Post) => void
}

export default function CreatePostModal({ onClose, onCreated }: Props) {
  const { user } = useAuth()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [caption, setCaption] = useState('')
  const [location, setLocation] = useState('')
  const [dragging, setDragging] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const submittingRef = useRef(false)

  function selectFile(f: File | undefined) {
    if (!f) return
    if (!f.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    setError(null)
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  function reset() {
    setFile(null)
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    setCaption('')
    setLocation('')
    setError(null)
  }

  async function submit() {
    if (!file || submittingRef.current) return
    submittingRef.current = true
    setSubmitting(true)
    setError(null)
    try {
      const form = new FormData()
      form.append('image', file)
      form.append('caption', caption)
      form.append('location', location)
      const { post } = await api.createPost(form)
      onCreated(post)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not share your post.')
      setSubmitting(false)
      submittingRef.current = false
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <button className="absolute right-4 top-4 text-white/90 hover:text-white" onClick={onClose} aria-label="Close">
        <CloseIcon size={26} />
      </button>

      <div
        className="flex max-h-[85vh] w-full max-w-[400px] animate-modal-in flex-col overflow-hidden rounded-xl bg-white md:max-w-[720px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex h-11 items-center justify-between border-b border-ig-border px-3">
          {preview ? (
            <button onClick={reset} className="p-1" aria-label="Back" disabled={submitting}>
              <BackIcon size={22} />
            </button>
          ) : (
            <span className="w-6" />
          )}
          <span className="text-[15px] font-semibold">Create new post</span>
          {preview ? (
            <button onClick={submit} disabled={submitting} className="text-sm font-semibold text-ig-blue hover:text-ig-text disabled:opacity-40">
              {submitting ? 'Sharing…' : 'Share'}
            </button>
          ) : (
            <span className="w-6" />
          )}
        </div>

        {error && <div className="bg-red-50 px-4 py-2 text-center text-xs text-ig-red">{error}</div>}

        {!preview ? (
          <div
            className={`flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 transition-colors ${
              dragging ? 'bg-blue-50' : 'bg-white'
            }`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              selectFile(e.dataTransfer.files?.[0])
            }}
          >
            <CreateIcon size={72} className="text-ig-text" strokeWidth={1} />
            <p className="text-xl font-light">Drag photos here</p>
            <button className="btn-primary" onClick={() => inputRef.current?.click()}>
              Select from computer
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => selectFile(e.target.files?.[0])}
            />
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
            <div className="flex aspect-square w-full items-center justify-center bg-black md:w-[420px] md:shrink-0">
              <img src={preview} alt="preview" className="max-h-full max-w-full object-contain" />
            </div>
            <div className="flex flex-1 flex-col overflow-y-auto p-4">
              <div className="mb-3 flex items-center gap-2">
                <Avatar src={user?.avatarUrl} username={user?.username ?? '?'} size={28} />
                <span className="text-sm font-semibold">{user?.username}</span>
              </div>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={2200}
                placeholder="Write a caption…"
                className="min-h-[120px] flex-1 resize-none text-sm placeholder:text-ig-muted focus:outline-none"
              />
              <div className="mt-2 border-t border-ig-border pt-2">
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  maxLength={120}
                  placeholder="Add location"
                  className="w-full text-sm placeholder:text-ig-muted focus:outline-none"
                />
              </div>
              <div className="mt-2 text-right text-[11px] text-ig-muted">{caption.length}/2,200</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

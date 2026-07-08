import { useRef, useState } from 'react'
import { api, ApiError } from '../api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Avatar from '../components/Avatar'

export default function EditProfile() {
  const { user, setUser } = useAuth()
  const toast = useToast()
  const fileRef = useRef<HTMLInputElement>(null)
  const [fullName, setFullName] = useState(user?.fullName ?? '')
  const [bio, setBio] = useState(user?.bio ?? '')
  const [website, setWebsite] = useState(user?.website ?? '')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!user) return null

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const { user: updated } = await api.updateProfile({ fullName, bio, website })
      setUser(updated)
      toast('Profile updated.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save changes.')
    } finally {
      setSaving(false)
    }
  }

  async function onAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const form = new FormData()
      form.append('avatar', file)
      const { user: updated } = await api.uploadAvatar(form)
      setUser(updated)
      toast('Profile photo updated.')
    } catch {
      toast('Could not upload photo.')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="mx-auto max-w-[700px] px-4 py-6 md:py-10">
      <h1 className="mb-8 text-xl font-semibold">Edit profile</h1>

      {/* Avatar row */}
      <div className="mb-8 flex items-center gap-6 rounded-2xl bg-[#fafafa] p-4 md:ml-[110px]">
        <Avatar src={user.avatarUrl} username={user.username} size={56} />
        <div className="flex-1">
          <p className="font-semibold">{user.username}</p>
          <p className="text-sm text-ig-muted">{user.fullName}</p>
        </div>
        <button className="btn-primary" onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? 'Uploading…' : 'Change photo'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onAvatar} />
      </div>

      <form onSubmit={save} className="space-y-6">
        <Field label="Name">
          <input
            className="input-field !rounded-xl !py-2.5 !text-sm"
            value={fullName}
            maxLength={80}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full name"
          />
        </Field>

        <Field label="Username">
          <input className="input-field !rounded-xl !py-2.5 !text-sm !text-ig-muted" value={user.username} disabled />
          <p className="mt-1 text-xs text-ig-muted">Usernames can&apos;t be changed in this demo.</p>
        </Field>

        <Field label="Website">
          <input
            className="input-field !rounded-xl !py-2.5 !text-sm"
            value={website}
            maxLength={120}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="Website"
          />
        </Field>

        <Field label="Bio">
          <textarea
            className="input-field !rounded-xl !py-2.5 !text-sm"
            value={bio}
            maxLength={300}
            rows={3}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Bio"
          />
          <p className="mt-1 text-right text-xs text-ig-muted">{bio.length} / 300</p>
        </Field>

        {error && <p className="text-sm text-ig-red md:ml-[110px]">{error}</p>}

        <div className="md:ml-[110px]">
          <button type="submit" disabled={saving} className="btn-primary px-8">
            {saving ? 'Saving…' : 'Submit'}
          </button>
        </div>
      </form>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-start md:gap-8">
      <label className="pt-2 font-semibold md:w-[90px] md:shrink-0 md:text-right">{label}</label>
      <div className="flex-1">{children}</div>
    </div>
  )
}

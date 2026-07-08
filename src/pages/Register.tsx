import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../api'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', fullName: '', username: '', password: '' })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create your account.')
      setBusy(false)
    }
  }

  const valid = form.username.length >= 3 && form.password.length >= 6

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ig-bg px-4 py-8">
      <div className="w-full max-w-[350px]">
        <div className="border border-ig-border bg-white px-10 py-8">
          <h1 className="mb-3 text-center font-logo text-5xl">Instagram</h1>
          <p className="mb-5 text-center text-base font-semibold text-ig-muted">
            Sign up to see photos and videos from your friends.
          </p>
          <form onSubmit={submit} className="space-y-2">
            <input className="input-field" placeholder="Email" value={form.email} onChange={set('email')} />
            <input className="input-field" placeholder="Full Name" value={form.fullName} onChange={set('fullName')} />
            <input
              className="input-field"
              placeholder="Username"
              value={form.username}
              autoCapitalize="none"
              autoCorrect="off"
              onChange={set('username')}
            />
            <input
              className="input-field"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={set('password')}
            />
            <p className="py-2 text-center text-xs text-ig-muted">
              People who use our service may have uploaded your contact information to Instagram.{' '}
              <span className="text-[#385185]">Learn More</span>
            </p>
            <button type="submit" disabled={busy || !valid} className="btn-primary w-full !py-1.5">
              {busy ? 'Signing up…' : 'Sign up'}
            </button>
          </form>
          {error && <p className="mt-4 text-center text-sm text-ig-red">{error}</p>}
        </div>

        <div className="mt-3 border border-ig-border bg-white py-5 text-center text-sm">
          Have an account?{' '}
          <Link to="/login" className="font-semibold text-ig-blue">
            Log in
          </Link>
        </div>
      </div>
    </div>
  )
}

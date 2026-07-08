import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../api'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await login(username, password)
      navigate('/')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not log in.')
      setBusy(false)
    }
  }

  async function demoLogin() {
    setBusy(true)
    setError(null)
    try {
      await login('emma.wilson', 'password123')
      navigate('/')
    } catch {
      setError('Demo login failed.')
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ig-bg px-4 py-8">
      <div className="w-full max-w-[350px]">
        <div className="border border-ig-border bg-white px-10 py-10">
          <h1 className="mb-8 text-center font-logo text-5xl">Instagram</h1>
          <form onSubmit={submit} className="space-y-2">
            <input
              className="input-field"
              placeholder="Username or email"
              value={username}
              autoCapitalize="none"
              autoCorrect="off"
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              className="input-field"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit" disabled={busy || !username || !password} className="btn-primary w-full !py-1.5">
              {busy ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <div className="my-4 flex items-center gap-4">
            <div className="h-px flex-1 bg-ig-border" />
            <span className="text-xs font-semibold text-ig-muted">OR</span>
            <div className="h-px flex-1 bg-ig-border" />
          </div>

          <button onClick={demoLogin} disabled={busy} className="w-full text-sm font-semibold text-[#385185] hover:opacity-70">
            Log in with a demo account
          </button>

          {error && <p className="mt-4 text-center text-sm text-ig-red">{error}</p>}
        </div>

        <div className="mt-3 border border-ig-border bg-white py-5 text-center text-sm">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-ig-blue">
            Sign up
          </Link>
        </div>

        <div className="mt-4 rounded-lg bg-white/60 p-3 text-center text-xs text-ig-muted">
          Demo accounts: <b>emma.wilson</b>, <b>alex_rivera</b>, <b>nina.eats</b> … · password <b>password123</b>
        </div>
      </div>
    </div>
  )
}

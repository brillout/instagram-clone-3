import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { api } from '../api'
import type { User } from '../types'

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (username: string, password: string) => Promise<void>
  register: (b: { username: string; fullName: string; email: string; password: string }) => Promise<void>
  logout: () => Promise<void>
  setUser: (user: User) => void
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .me()
      .then(({ user }) => setUserState(user))
      .catch(() => setUserState(null))
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const { user } = await api.login({ username, password })
    setUserState(user)
  }, [])

  const register = useCallback(
    async (b: { username: string; fullName: string; email: string; password: string }) => {
      const { user } = await api.register(b)
      setUserState(user)
    },
    [],
  )

  const logout = useCallback(async () => {
    await api.logout()
    setUserState(null)
  }, [])

  const refresh = useCallback(async () => {
    try {
      const { user } = await api.me()
      setUserState(user)
    } catch {
      setUserState(null)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, register, logout, setUser: setUserState, refresh }),
    [user, loading, login, register, logout, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

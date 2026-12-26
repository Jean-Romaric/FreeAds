'use client'

import { createContext, useEffect, useState } from 'react'
import type { AuthUser } from '@/app/types/index'

type AuthContextType = {
  user: AuthUser | null
  token: string | null
  loading: boolean 
  login: (token: string, user: AuthUser) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  // Au chargement de la page : on relit ce qui a été sauvegardé
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('token')
      const savedUser = localStorage.getItem('user')
      if (savedToken && savedUser) {
        setToken(savedToken)
        setUser(JSON.parse(savedUser))//convetit en objet javascript
      }
    } catch {
      // données illisibles : on reste déconnecté
    }
    setLoading(false)
  }, [])

  function login(newToken: string, newUser: AuthUser) {

    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))// met en text json
    setToken(newToken)
    setUser(newUser)

  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
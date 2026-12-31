import { createContext, useContext, useState } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)

const TOKEN_KEY = 'sdms_token'
const USER_KEY = 'sdms_user'

function isExpired(token) {
  try {
    const payload = JSON.parse(
      atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))
    )
    return payload.exp * 1000 < Date.now()
  } catch {
    return true
  }
}

function loadUser() {
  const token = localStorage.getItem(TOKEN_KEY)
  const saved = localStorage.getItem(USER_KEY)
  if (!token || !saved || isExpired(token)) {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    return null
  }
  return JSON.parse(saved)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser)

  function saveSession(data) {
    const u = { username: data.username, fullName: data.fullName, role: data.role }
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(u))
    setUser(u)
  }

  async function login(username, password) {
    const res = await api.post('/api/auth/login', { username, password })
    saveSession(res.data)
  }

  async function register(body) {
    const res = await api.post('/api/auth/register', body)
    saveSession(res.data)
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
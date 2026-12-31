import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import LandingSections from '../components/LandingSections.jsx'

const inputClass =
  'mt-1 w-full rounded-md border border-stone-300 px-4 py-3 text-stone-800 focus:outline-none focus:ring-2 focus:ring-accent'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(username, password)
      navigate('/')
    } catch (err) {
      setError(
        err.response
          ? err.response.data?.message || 'Login failed'
          : 'Cannot reach the server'
      )
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-brand-50 font-sans text-stone-800">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b-2 border-accent bg-white px-16 py-5 text-brand-900">
        <a href="#top" className="font-display text-2xl tracking-wide">SDMS</a>
        <nav className="flex gap-8 text-sm font-medium">
          <a href="#services" className="hover:text-accent">Services</a>
          <a href="#about" className="hover:text-accent">About</a>
          <a href="#faq" className="hover:text-accent">FAQ</a>
        </nav>
      </header>

      <main className="grid flex-1 grid-cols-3 items-center gap-12 bg-linear-to-br from-brand-50 to-brand-200 px-16 py-20">
        <div className="col-span-2">
          <h1 className="max-w-2xl font-display text-6xl leading-tight text-brand-900">
            Subsidies, managed with clarity
          </h1>
          <div className="mt-6 h-1 w-24 bg-accent" />
          <p className="mt-6 max-w-lg text-lg text-stone-600">
            A single platform for registration, verification and disbursement tracking.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border-t-4 border-accent bg-white p-8 shadow-xl">
          <h2 className="font-display text-2xl text-brand-900">Log in</h2>

          {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <label className="block text-sm font-medium">
            Username
            <input className={inputClass} required value={username}
              onChange={(e) => setUsername(e.target.value)} />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input className={inputClass} type="password" required value={password}
              onChange={(e) => setPassword(e.target.value)} />
          </label>

          <button disabled={busy}
            className="w-full rounded-md bg-brand-600 py-3 font-bold text-white hover:bg-brand-700 disabled:opacity-50">
            {busy ? 'Logging in...' : 'Log in'}
          </button>

          <p className="text-center text-sm">
            New here?{' '}
            <Link to="/register" className="font-bold text-brand-600">Create an account</Link>
          </p>
        </form>
      </main>

      <LandingSections />
    </div>
  )
}
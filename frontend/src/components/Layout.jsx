import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { PAGES } from '../pages.js'
import { nice } from '../lib.js'

export default function Layout() {
  const { user, logout } = useAuth()

  return (
    <div className="flex min-h-screen bg-brand-50 font-sans text-stone-800">
      <aside className="sticky top-0 flex h-screen w-56 shrink-0 flex-col bg-brand-900 p-4 text-white">
        <h1 className="mb-6 border-b border-accent pb-3 font-display text-2xl">SDMS</h1>
        <nav className="flex-1 space-y-1">
          {PAGES.filter((p) => p.roles.includes(user.role)).map((p) => (
            <NavLink key={p.path} to={p.path}
              className={({ isActive }) => `block rounded-md px-3 py-2 ${isActive ? 'bg-white text-brand-900 font-bold' : 'hover:bg-white/10'}`}>
              {p.label}
            </NavLink>
          ))}
        </nav>
        <p className="font-bold">{user.fullName}</p>
        <p className="mb-3 text-xs text-brand-200">{nice(user.role)}</p>
        <button onClick={logout} className="text-left text-sm text-accent">Log out</button>
      </aside>
        <main className="flex min-w-0 flex-1 animate-rise flex-col p-5">
          <Outlet />
        </main>
    </div>
  )
}
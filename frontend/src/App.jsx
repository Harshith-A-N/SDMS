import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Applications from './pages/Applications.jsx'
import ApplicationDetail from './pages/ApplicationDetail.jsx'
import Profile from './pages/Profile.jsx'
import Beneficiaries from './pages/Beneficiaries.jsx'
import Disbursements from './pages/Disbursements.jsx'
import { PAGES } from './pages.js'
import Dashboard from './pages/Dashboard.jsx'
import { Schemes, Users, AuditLogs } from './pages/Admin.jsx'

const SCREENS = {
  '/my-applications': <Applications />,
  '/applications': <Applications />,
  '/profile': <Profile />,
  '/beneficiaries': <Beneficiaries />,
  '/disbursements': <Disbursements />,
  '/dashboard': <Dashboard />,
  '/schemes': <Schemes />,
  '/users': <Users />,
  '/audit-logs': <AuditLogs />,
}

export default function App() {
  const { user } = useAuth()
  const allowed = PAGES.filter((p) => p.roles.includes(user?.role))

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={user ? <Layout /> : <Navigate to="/login" replace />}>
        {allowed.map((p) => (
          <Route key={p.path} path={p.path}
            element={SCREENS[p.path] || <h2 className="text-2xl">{p.label}</h2>} />
        ))}
        {allowed.filter((p) => p.path.endsWith('applications')).map((p) => (
          <Route key={`${p.path}-detail`} path={`${p.path}/:id`} element={<ApplicationDetail />} />
        ))}
        <Route path="*" element={<Navigate to={allowed[0]?.path || '/login'} replace />} />
      </Route>
    </Routes>
  )
}
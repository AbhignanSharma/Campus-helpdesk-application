import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV_LINKS = {
  REQUEST_CREATOR: [
    { to: '/requests', label: 'My Requests' },
    { to: '/requests/new', label: 'New Request' },
    { to: '/help', label: 'Help' },
  ],
  ASSIGNEE: [
    { to: '/assigned', label: 'My Work' },
    { to: '/help', label: 'Help' },
  ],
  FACILITY_HEAD: [
    { to: '/requests/all', label: 'Requests' },
    { to: '/reports', label: 'Reports' },
    { to: '/help', label: 'Help' },
  ],
  ADMIN: [
    { to: '/requests/all', label: 'Requests' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/facilities', label: 'Facilities' },
    { to: '/reports', label: 'Reports' },
    { to: '/help', label: 'Help' },
  ],
}

const ROLE_BADGE = {
  ADMIN: { label: 'Admin', color: 'bg-rose-50 text-rose-600' },
  FACILITY_HEAD: { label: 'Facility Head', color: 'bg-violet-50 text-violet-600' },
  ASSIGNEE: { label: 'Assignee', color: 'bg-sky-50 text-sky-600' },
  REQUEST_CREATOR: { label: 'Member', color: 'bg-emerald-50 text-emerald-600' },
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const links = NAV_LINKS[user?.role] || []
  const badge = ROLE_BADGE[user?.role]

  return (
    <header style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}
      className="sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
            style={{ background: 'var(--accent)' }}>
            OHD
          </div>
          <span className="font-semibold text-sm tracking-tight" style={{ color: 'var(--text)' }}>
            Campus Help Desk
          </span>
        </Link>

        {/* Nav links */}
        {user && (
          <nav className="hidden md:flex items-center gap-1">
            {links.map(({ to, label }) => {
              const active = location.pathname === to || location.pathname.startsWith(to + '/')
              return (
                <Link key={to} to={to}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                  style={{
                    color: active ? 'var(--accent)' : 'var(--text-2)',
                    background: active ? 'var(--accent-light)' : 'transparent',
                  }}
                  onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--surface-2)' }}
                  onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
                >
                  {label}
                </Link>
              )
            })}
          </nav>
        )}

        {/* User area */}
        {user && (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-medium leading-tight" style={{ color: 'var(--text)' }}>{user.name}</span>
              {badge && (
                <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium leading-tight ${badge.color}`}>
                  {badge.label}
                </span>
              )}
            </div>
            <button onClick={handleLogout}
              className="text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--text-2)', border: '1px solid var(--border)' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-2)'; e.currentTarget.style.color = 'var(--text)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-2)' }}
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}

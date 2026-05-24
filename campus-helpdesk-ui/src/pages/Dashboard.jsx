import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'

const ROLE_CARDS = {
  REQUEST_CREATOR: [
    { label: 'New Request', to: '/requests/new', desc: 'Report a campus issue', accent: true,
      icon: '＋' },
    { label: 'My Requests', to: '/requests', desc: 'Track your submissions',
      icon: '◎' },
    { label: 'Help Guide', to: '/help', desc: 'How to use OHD',
      icon: '?' },
  ],
  ASSIGNEE: [
    { label: 'My Work Queue', to: '/assigned', desc: 'View assigned tasks', accent: true,
      icon: '⊡' },
    { label: 'Help Guide', to: '/help', desc: 'Assignee tips',
      icon: '?' },
  ],
  FACILITY_HEAD: [
    { label: 'All Requests', to: '/requests/all', desc: 'Manage & assign requests', accent: true,
      icon: '≡' },
    { label: 'Reports', to: '/reports', desc: 'Facility performance',
      icon: '▤' },
    { label: 'Help Guide', to: '/help', desc: 'Facility head guide',
      icon: '?' },
  ],
  ADMIN: [
    { label: 'All Requests', to: '/requests/all', desc: 'System-wide requests', accent: true,
      icon: '≡' },
    { label: 'Manage Users', to: '/admin/users', desc: 'Roles & accounts',
      icon: '⊙' },
    { label: 'Facilities', to: '/admin/facilities', desc: 'Campus facilities',
      icon: '⊞' },
    { label: 'Reports', to: '/reports', desc: 'Analytics & metrics',
      icon: '▤' },
  ],
}

const ROLE_GREETING = {
  ADMIN: 'System Administrator',
  FACILITY_HEAD: 'Facility Head',
  ASSIGNEE: 'Service Assignee',
  REQUEST_CREATOR: 'Member',
}

export default function Dashboard() {
  const { user } = useAuth()
  const cards = ROLE_CARDS[user?.role] || []
  const roleLabel = ROLE_GREETING[user?.role] || ''

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 fade-up">
      {/* Header */}
      <div className="mb-10">
        <p className="text-sm font-medium mb-1" style={{ color: 'var(--accent)' }}>{roleLabel}</p>
        <h1 className="text-3xl font-semibold mb-2" style={{ color: 'var(--text)', letterSpacing: '-0.03em' }}>
          Good to see you, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-2)' }}>
          What would you like to do today?
        </p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cards.map(({ label, to, desc, accent, icon }) => (
          <Link key={to} to={to}
            className="group relative flex items-start gap-4 p-5 rounded-2xl transition-all duration-200"
            style={{
              background: accent ? 'var(--accent)' : 'var(--surface)',
              border: accent ? 'none' : '1px solid var(--border)',
              boxShadow: accent ? '0 4px 14px rgba(232,153,58,0.25)' : 'var(--shadow-sm)',
              color: accent ? '#fff' : 'var(--text)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = accent
                ? '0 8px 24px rgba(232,153,58,0.35)'
                : 'var(--shadow-md)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = accent
                ? '0 4px 14px rgba(232,153,58,0.25)'
                : 'var(--shadow-sm)'
            }}
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-base font-semibold"
              style={{
                background: accent ? 'rgba(255,255,255,0.2)' : 'var(--surface-2)',
                color: accent ? '#fff' : 'var(--text-2)',
              }}>
              {icon}
            </div>
            <div>
              <p className="font-semibold text-sm mb-0.5">{label}</p>
              <p className="text-sm" style={{ color: accent ? 'rgba(255,255,255,0.75)' : 'var(--text-2)' }}>
                {desc}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

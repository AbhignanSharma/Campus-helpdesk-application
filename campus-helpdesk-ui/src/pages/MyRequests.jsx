import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'

const SEV_COLOR = {
  CRITICAL: 'text-red-500',
  HIGH: 'text-orange-500',
  MEDIUM: 'text-amber-500',
  LOW: 'text-gray-400',
}

export default function MyRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/requests/my')
      .then(r => setRequests(r.data))
      .catch(() => setError('Failed to load requests'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 fade-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text)', letterSpacing: '-0.02em' }}>
            My Requests
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>
            {requests.length} {requests.length === 1 ? 'request' : 'requests'} submitted
          </p>
        </div>
        <Link to="/requests/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all"
          style={{ background: 'var(--accent)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
        >
          <span className="text-base leading-none">+</span> New
        </Link>
      </div>

      {error && <p className="text-sm mb-4" style={{ color: '#DC2626' }}>{error}</p>}

      {requests.length === 0 ? (
        <div className="text-center py-20 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-3xl mb-3">📋</p>
          <p className="font-medium mb-1" style={{ color: 'var(--text)' }}>No requests yet</p>
          <p className="text-sm mb-5" style={{ color: 'var(--text-3)' }}>Submit your first campus service request</p>
          <Link to="/requests/new" className="text-sm font-medium" style={{ color: 'var(--accent)' }}>
            Create request →
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {requests.map((r, i) => (
            <Link to={`/requests/${r.id}`} key={r.id}
              className="flex items-center gap-4 p-4 rounded-2xl transition-all duration-150 group"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                animationDelay: `${i * 40}ms`,
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none' }}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                style={{ background: 'var(--surface-2)', color: 'var(--text-3)' }}>
                #{r.id}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate" style={{ color: 'var(--text)' }}>{r.facilityName}</p>
                <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-3)' }}>{r.description}</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <StatusBadge status={r.status} />
                <span className={`text-xs font-medium ${SEV_COLOR[r.severity] || 'text-gray-400'}`}>{r.severity}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

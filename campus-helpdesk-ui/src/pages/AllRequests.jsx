import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'

const STATUSES = ['', 'UNASSIGNED', 'ASSIGNED', 'WORK_IN_PROGRESS', 'CLOSED', 'REJECTED']

const SEV_COLOR = {
  CRITICAL: 'text-red-500',
  HIGH: 'text-orange-500',
  MEDIUM: 'text-amber-500',
  LOW: 'text-gray-400',
}

export default function AllRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    setLoading(true)
    const url = filter ? `/requests/by-status?status=${filter}` : '/requests'
    api.get(url)
      .then(r => setRequests(r.data))
      .finally(() => setLoading(false))
  }, [filter])

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 fade-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text)', letterSpacing: '-0.02em' }}>
            All Requests
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>
            {!loading && `${requests.length} ${requests.length === 1 ? 'request' : 'requests'}`}
          </p>
        </div>
        <select
          className="rounded-xl px-3.5 py-2 text-sm outline-none"
          style={{ background: 'var(--surface)', border: '1.5px solid var(--border)', color: 'var(--text)' }}
          value={filter} onChange={e => setFilter(e.target.value)}
        >
          {STATUSES.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
        </select>
      </div>

      {loading ? <Spinner /> : requests.length === 0 ? (
        <div className="text-center py-20 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-3xl mb-3">🔍</p>
          <p className="font-medium" style={{ color: 'var(--text)' }}>No requests found</p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>Try a different status filter</p>
        </div>
      ) : (
        <div className="space-y-2">
          {requests.map((r, i) => (
            <Link to={`/requests/${r.id}`} key={r.id}
              className="flex items-center gap-4 p-4 rounded-2xl transition-all duration-150"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', animationDelay: `${i * 30}ms` }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none' }}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                style={{ background: 'var(--surface-2)', color: 'var(--text-3)' }}>
                #{r.id}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm truncate" style={{ color: 'var(--text)' }}>{r.facilityName}</p>
                </div>
                <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-3)' }}>
                  {r.creatorName} · {r.description}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <StatusBadge status={r.status} />
                <span className={`text-xs font-medium ${SEV_COLOR[r.severity] || ''}`}>{r.severity}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

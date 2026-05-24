import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'

export default function AssignedToMe() {
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)
  const [remarks, setRemarks] = useState({})
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  async function refresh() {
    const r = await api.get('/assignments/assigned-to-me')
    setAssignments(r.data)
  }

  useEffect(() => { refresh().finally(() => setLoading(false)) }, [])

  async function handleMarkInProgress(requestId) {
    setUpdating(requestId)
    setError('')
    try {
      await api.put(`/requests/${requestId}/status`, {
        newStatus: 'WORK_IN_PROGRESS',
        remark: remarks[requestId] || '',
      })
      setMsg(`Request #${requestId} marked as Work In Progress.`)
      setRemarks(r => ({ ...r, [requestId]: '' }))
      await refresh()
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed')
    } finally {
      setUpdating(null)
    }
  }

  if (loading) return <Spinner />

  const active = assignments.filter(a => !['CLOSED', 'REJECTED'].includes(a.requestStatus))
  const done = assignments.filter(a => ['CLOSED', 'REJECTED'].includes(a.requestStatus))

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text)', letterSpacing: '-0.02em' }}>
          My Work Queue
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>
          {active.length} active · {done.length} completed
        </p>
      </div>

      {msg && (
        <div className="rounded-xl px-4 py-2.5 text-sm mb-4 fade-in"
          style={{ background: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0' }}>
          ✓ {msg}
        </div>
      )}
      {error && (
        <div className="rounded-xl px-4 py-2.5 text-sm mb-4 fade-in"
          style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
          {error}
        </div>
      )}

      {assignments.length === 0 ? (
        <div className="text-center py-20 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-3xl mb-3">✓</p>
          <p className="font-medium" style={{ color: 'var(--text)' }}>All clear</p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>No assignments yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map(a => (
            <div key={a.id} className="rounded-2xl p-5 transition-all"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                boxShadow: 'var(--shadow-sm)',
                opacity: ['CLOSED', 'REJECTED'].includes(a.requestStatus) ? 0.6 : 1,
              }}>
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1 min-w-0">
                  <Link to={`/requests/${a.requestId}`}
                    className="text-sm font-semibold hover:underline"
                    style={{ color: 'var(--accent)' }}>
                    Request #{a.requestId}
                  </Link>
                  <p className="text-sm mt-0.5 line-clamp-2" style={{ color: 'var(--text-2)' }}>
                    {a.facilityName} · {a.requestDescription}
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>
                    Assigned {new Date(a.assignedAt).toLocaleString()}
                    {a.note && <span className="italic"> · {a.note}</span>}
                  </p>
                </div>
                <div className="ml-3 shrink-0">
                  <StatusBadge status={a.requestStatus} />
                </div>
              </div>

              {a.requestStatus === 'ASSIGNED' && (
                <div className="flex gap-2 mt-3 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
                  <input type="text" placeholder="Remark (optional)"
                    className="flex-1 rounded-xl px-3 py-2 text-sm outline-none"
                    style={{ background: 'var(--bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'}
                    value={remarks[a.requestId] || ''}
                    onChange={e => setRemarks(r => ({ ...r, [a.requestId]: e.target.value }))}
                  />
                  <button
                    onClick={() => handleMarkInProgress(a.requestId)}
                    disabled={updating === a.requestId}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 disabled:opacity-50"
                    style={{ background: '#FEF3C7', color: '#92400E', border: '1px solid #FDE68A' }}>
                    {updating === a.requestId ? '…' : 'Mark In Progress'}
                  </button>
                </div>
              )}

              {a.requestStatus === 'WORK_IN_PROGRESS' && (
                <p className="text-xs mt-2 pt-2" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-3)' }}>
                  Work in progress —{' '}
                  <Link to={`/requests/${a.requestId}`} className="font-medium" style={{ color: 'var(--accent)' }}>
                    view details
                  </Link>
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

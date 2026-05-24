import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import Spinner from '../components/Spinner'

const inputCls = "w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all"
const inputStyle = { background: 'var(--bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }

function SectionCard({ title, children }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
      {title && <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-3)' }}>{title}</p>}
      {children}
    </div>
  )
}

export default function RequestDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [request, setRequest] = useState(null)
  const [history, setHistory] = useState([])
  const [assignments, setAssignments] = useState([])
  const [assignees, setAssignees] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [actionForm, setActionForm] = useState({ type: '', reason: '' })
  const [assignForm, setAssignForm] = useState({ assigneeId: '', note: '' })
  const [assigning, setAssigning] = useState(false)
  const [statusRemark, setStatusRemark] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const role = user?.role
  const isAdminOrHead = role === 'ADMIN' || role === 'FACILITY_HEAD'
  const isAssignee = role === 'ASSIGNEE'
  const isCreator = role === 'REQUEST_CREATOR'
  const isTerminal = request && ['CLOSED', 'REJECTED'].includes(request.status)

  async function reload() {
    const [r, h] = await Promise.all([
      api.get(`/requests/${id}`),
      api.get(`/requests/${id}/history`),
    ])
    setRequest(r.data)
    setHistory(h.data)
    if (isAdminOrHead) {
      const a = await api.get(`/requests/${id}/assignments`)
      setAssignments(a.data)
    }
  }

  useEffect(() => {
    const init = async () => {
      await reload()
      if (isAdminOrHead) {
        const u = await api.get('/admin/users')
        setAssignees(u.data.filter(u => u.role === 'ASSIGNEE'))
      }
    }
    init().finally(() => setLoading(false))
  }, [id])

  async function handleAction(e) {
    e.preventDefault()
    setError('')
    try {
      const endpoint = actionForm.type === 'close' ? `/requests/${id}/close` : `/requests/${id}/reject`
      await api.put(endpoint, { reason: actionForm.reason })
      setMsg(actionForm.type === 'close' ? 'Request closed successfully.' : 'Request rejected.')
      setActionForm({ type: '', reason: '' })
      await reload()
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed')
    }
  }

  async function handleAssign(e) {
    e.preventDefault()
    setError('')
    setAssigning(true)
    try {
      await api.post(`/requests/${id}/assign`, {
        assigneeId: Number(assignForm.assigneeId),
        note: assignForm.note,
      })
      setMsg('Request assigned.')
      setAssignForm({ assigneeId: '', note: '' })
      await reload()
    } catch (err) {
      setError(err.response?.data?.message || 'Assignment failed')
    } finally {
      setAssigning(false)
    }
  }

  async function handleMarkInProgress() {
    setError('')
    setUpdatingStatus(true)
    try {
      await api.put(`/requests/${id}/status`, { newStatus: 'WORK_IN_PROGRESS', remark: statusRemark })
      setMsg('Status updated to Work In Progress.')
      setStatusRemark('')
      await reload()
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed')
    } finally {
      setUpdatingStatus(false)
    }
  }

  if (loading) return <Spinner />
  if (!request) return <p className="p-6 text-sm" style={{ color: '#DC2626' }}>Request not found.</p>

  return (
    <div className="max-w-2xl mx-auto px-6 py-10 space-y-4 fade-up">
      <button onClick={() => navigate(-1)}
        className="text-sm flex items-center gap-1 transition-colors mb-2"
        style={{ color: 'var(--text-3)' }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
      >
        ← Back
      </button>

      {/* Main info */}
      <SectionCard>
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-3)' }}>Request #{request.id}</p>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text)', letterSpacing: '-0.02em' }}>
              {request.facilityName}
            </h2>
          </div>
          <StatusBadge status={request.status} />
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-4 text-sm">
          {[
            { k: 'Submitted by', v: request.creatorName },
            { k: 'Severity', v: request.severity },
            { k: 'Created', v: new Date(request.createdAt).toLocaleString() },
            request.updatedAt && { k: 'Updated', v: new Date(request.updatedAt).toLocaleString() },
            request.closeReason && { k: 'Reason', v: request.closeReason },
          ].filter(Boolean).map(({ k, v }) => (
            <div key={k}>
              <p className="text-xs mb-0.5" style={{ color: 'var(--text-3)' }}>{k}</p>
              <p className="font-medium text-sm" style={{ color: 'var(--text)' }}>{v}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl p-3.5 text-sm leading-relaxed" style={{ background: 'var(--surface-2)', color: 'var(--text-2)' }}>
          {request.description}
        </div>
      </SectionCard>

      {/* Alerts */}
      {msg && (
        <div className="rounded-xl px-4 py-2.5 text-sm fade-in"
          style={{ background: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0' }}>
          ✓ {msg}
        </div>
      )}
      {error && (
        <div className="rounded-xl px-4 py-2.5 text-sm fade-in"
          style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
          {error}
        </div>
      )}

      {/* ADMIN / FACILITY_HEAD actions */}
      {isAdminOrHead && !isTerminal && (
        <SectionCard title="Actions">
          {/* Assign */}
          <form onSubmit={handleAssign} className="space-y-3 mb-5 pb-5" style={{ borderBottom: '1px solid var(--border)' }}>
            <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>Assign to Assignee</p>
            <div className="flex gap-2">
              <select required className="flex-1 rounded-xl px-3.5 py-2.5 text-sm outline-none"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
                value={assignForm.assigneeId}
                onChange={e => setAssignForm({ ...assignForm, assigneeId: e.target.value })}
              >
                <option value="">Select assignee…</option>
                {assignees.map(a => <option key={a.id} value={a.id}>{a.name} · {a.department}</option>)}
              </select>
              <input type="text" placeholder="Note (optional)"
                className="flex-1 rounded-xl px-3.5 py-2.5 text-sm outline-none"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
                value={assignForm.note}
                onChange={e => setAssignForm({ ...assignForm, note: e.target.value })}
              />
              <button type="submit" disabled={assigning}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white shrink-0 disabled:opacity-50"
                style={{ background: 'var(--accent)' }}
                onMouseEnter={e => { if (!assigning) e.currentTarget.style.background = 'var(--accent-hover)' }}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
              >
                {assigning ? '…' : 'Assign'}
              </button>
            </div>
          </form>

          {/* Close / Reject */}
          <div>
            <p className="text-sm font-medium mb-3" style={{ color: 'var(--text)' }}>Close or Reject</p>
            {actionForm.type ? (
              <form onSubmit={handleAction} className="space-y-2">
                <textarea required rows={2}
                  placeholder={actionForm.type === 'close' ? 'Reason for closing…' : 'Reason for rejection…'}
                  className={`${inputCls} resize-none`} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                  value={actionForm.reason}
                  onChange={e => setActionForm({ ...actionForm, reason: e.target.value })}
                />
                <div className="flex gap-2">
                  <button type="submit"
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
                    style={{ background: actionForm.type === 'close' ? '#16A34A' : '#DC2626' }}
                  >
                    Confirm {actionForm.type === 'close' ? 'Close' : 'Reject'}
                  </button>
                  <button type="button" onClick={() => setActionForm({ type: '', reason: '' })}
                    className="px-4 py-2 rounded-xl text-sm font-medium"
                    style={{ color: 'var(--text-2)', background: 'var(--surface-2)' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => setActionForm({ type: 'close', reason: '' })}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
                  style={{ background: '#16A34A' }}>
                  Close Request
                </button>
                <button onClick={() => setActionForm({ type: 'reject', reason: '' })}
                  className="px-4 py-2 rounded-xl text-sm font-semibold"
                  style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
                  Reject Request
                </button>
              </div>
            )}
          </div>
        </SectionCard>
      )}

      {/* REQUEST_CREATOR close */}
      {isCreator && !isTerminal && (
        <SectionCard title="Actions">
          {actionForm.type === 'close' ? (
            <form onSubmit={handleAction} className="space-y-2">
              <textarea required rows={2} placeholder="Reason for closing…"
                className={`${inputCls} resize-none`} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
                value={actionForm.reason}
                onChange={e => setActionForm({ ...actionForm, reason: e.target.value })}
              />
              <div className="flex gap-2">
                <button type="submit"
                  className="px-4 py-2 rounded-xl text-sm font-semibold"
                  style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
                  Confirm Close
                </button>
                <button type="button" onClick={() => setActionForm({ type: '', reason: '' })}
                  className="px-4 py-2 rounded-xl text-sm font-medium"
                  style={{ color: 'var(--text-2)', background: 'var(--surface-2)' }}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button onClick={() => setActionForm({ type: 'close', reason: '' })}
              className="text-sm font-medium"
              style={{ color: '#DC2626' }}>
              Close this request
            </button>
          )}
        </SectionCard>
      )}

      {/* ASSIGNEE mark in progress */}
      {isAssignee && request.status === 'ASSIGNED' && (
        <SectionCard title="Update Status">
          <div className="flex gap-2">
            <input type="text" placeholder="Remark (optional)"
              className={`${inputCls} flex-1`} style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
              value={statusRemark}
              onChange={e => setStatusRemark(e.target.value)}
            />
            <button onClick={handleMarkInProgress} disabled={updatingStatus}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold shrink-0 disabled:opacity-50"
              style={{ background: '#FEF3C7', color: '#92400E', border: '1px solid #FDE68A' }}>
              {updatingStatus ? '…' : 'Mark In Progress'}
            </button>
          </div>
        </SectionCard>
      )}

      {/* Assignment history */}
      {isAdminOrHead && assignments.length > 0 && (
        <SectionCard title="Assignment History">
          <div className="space-y-3">
            {assignments.map(a => (
              <div key={a.id} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                  style={{ background: 'var(--surface-2)', color: 'var(--text-3)' }}>
                  {a.assigneeName?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{a.assigneeName}</p>
                  <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                    by {a.assignedByName} · {new Date(a.assignedAt).toLocaleString()}
                  </p>
                  {a.note && <p className="text-xs mt-0.5 italic" style={{ color: 'var(--text-2)' }}>{a.note}</p>}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Status history timeline */}
      <SectionCard title="Activity Timeline">
        {history.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>No history yet.</p>
        ) : (
          <div className="relative">
            <div className="absolute left-3 top-0 bottom-0 w-px" style={{ background: 'var(--border)' }} />
            <div className="space-y-5 ml-8">
              {history.map(h => (
                <div key={h.id} className="relative">
                  <div className="absolute -left-8 mt-1 w-2.5 h-2.5 rounded-full border-2"
                    style={{ background: 'var(--accent)', borderColor: 'var(--accent)', marginLeft: '-1px' }} />
                  <p className="text-xs mb-0.5" style={{ color: 'var(--text-3)' }}>
                    {new Date(h.changedAt).toLocaleString()}
                  </p>
                  <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                    {h.oldStatus ? `${h.oldStatus.replace('_', ' ')} → ` : ''}{h.newStatus.replace('_', ' ')}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-3)' }}>by {h.changedByName}</p>
                  {h.remark && <p className="text-xs mt-0.5 italic" style={{ color: 'var(--text-2)' }}>{h.remark}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  )
}

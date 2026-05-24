import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

const SEV_DESC = {
  LOW: 'Minor inconvenience, not urgent',
  MEDIUM: 'Affects work but has workaround',
  HIGH: 'Significant impact, needs attention',
  CRITICAL: 'Urgent — blocking operations',
}

const inputCls = "w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all"
const inputStyle = { background: 'var(--surface)', border: '1.5px solid var(--border)', color: 'var(--text)' }

export default function NewRequest() {
  const navigate = useNavigate()
  const [facilities, setFacilities] = useState([])
  const [form, setForm] = useState({ facilityId: '', severity: 'MEDIUM', description: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/facilities').then(r => setFacilities(r.data))
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/requests', { ...form, facilityId: Number(form.facilityId) })
      navigate('/requests')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-6 py-10 fade-up">
      <div className="mb-8">
        <button onClick={() => navigate(-1)} className="text-sm mb-4 flex items-center gap-1 transition-colors"
          style={{ color: 'var(--text-3)' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
        >
          ← Back
        </button>
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text)', letterSpacing: '-0.02em' }}>
          New Service Request
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-2)' }}>
          Describe the issue and we'll route it to the right team.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Facility */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Facility</label>
          <select required className={inputCls} style={inputStyle}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
            value={form.facilityId}
            onChange={e => setForm({ ...form, facilityId: e.target.value })}
          >
            <option value="">Select a facility…</option>
            {facilities.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>

        {/* Severity */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text)' }}>Severity</label>
          <div className="grid grid-cols-2 gap-2">
            {SEVERITIES.map(s => (
              <button type="button" key={s}
                onClick={() => setForm({ ...form, severity: s })}
                className="text-left px-3.5 py-3 rounded-xl text-sm transition-all"
                style={{
                  border: form.severity === s ? '1.5px solid var(--accent)' : '1.5px solid var(--border)',
                  background: form.severity === s ? 'var(--accent-light)' : 'var(--surface)',
                  color: form.severity === s ? 'var(--accent)' : 'var(--text)',
                }}
              >
                <p className="font-medium">{s}</p>
                <p className="text-xs mt-0.5 opacity-70">{SEV_DESC[s]}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Description</label>
          <textarea required rows={4}
            placeholder="Describe the issue in detail — location, what happened, any relevant context…"
            className={`${inputCls} resize-none`} style={inputStyle}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
          />
        </div>

        {error && (
          <div className="rounded-xl px-3.5 py-2.5 text-sm"
            style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
            {error}
          </div>
        )}

        <button type="submit" disabled={loading}
          className="w-full rounded-xl py-2.5 text-sm font-semibold text-white transition-all disabled:opacity-60"
          style={{ background: 'var(--accent)' }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'var(--accent-hover)' }}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
        >
          {loading ? 'Submitting…' : 'Submit Request'}
        </button>
      </form>
    </div>
  )
}

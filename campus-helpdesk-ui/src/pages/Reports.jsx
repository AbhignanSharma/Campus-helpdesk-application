import { useEffect, useState } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/Spinner'

function StatGrid({ stats }) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
      {stats.map(({ label, value, color }) => (
        <div key={label} className="rounded-xl p-3 text-center"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          <p className="text-2xl font-bold" style={{ color: color || 'var(--text)' }}>{value}</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>{label}</p>
        </div>
      ))}
    </div>
  )
}

export default function Reports() {
  const { user } = useAuth()
  const isAdmin = user.role === 'ADMIN'

  const [facilities, setFacilities] = useState([])
  const [selectedFacility, setSelectedFacility] = useState('')
  const [report, setReport] = useState(null)
  const [systemReport, setSystemReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  useEffect(() => {
    api.get('/facilities').then(r => setFacilities(r.data))
    if (isAdmin) {
      setLoading(true)
      api.get('/reports/system').then(r => setSystemReport(r.data)).finally(() => setLoading(false))
    }
  }, [isAdmin])

  async function loadFacilityReport() {
    if (!selectedFacility) return
    setLoading(true)
    try {
      const url = from && to
        ? `/reports/facility/${selectedFacility}/by-date?from=${from}&to=${to}`
        : `/reports/facility/${selectedFacility}`
      const r = await api.get(url)
      setReport(r.data)
    } finally {
      setLoading(false)
    }
  }

  const mkStats = (d) => [
    { label: 'Total', value: d.total ?? d.totalRequests, color: 'var(--text)' },
    { label: 'Unassigned', value: d.unassigned, color: '#6B7280' },
    { label: 'Assigned', value: d.assigned, color: '#2563EB' },
    { label: 'In Progress', value: d.workInProgress, color: '#D97706' },
    { label: 'Closed', value: d.closed, color: '#16A34A' },
    { label: 'Rejected', value: d.rejected, color: '#DC2626' },
  ]

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 fade-up space-y-6">
      <h1 className="text-2xl font-semibold" style={{ color: 'var(--text)', letterSpacing: '-0.02em' }}>Reports</h1>

      {/* System overview */}
      {isAdmin && systemReport && (
        <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-3)' }}>
            System Overview
          </p>
          <StatGrid stats={mkStats({ ...systemReport, total: systemReport.totalRequests })} />
        </div>
      )}

      {/* Facility report */}
      <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
        <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-3)' }}>
          Facility Report
        </p>
        <div className="flex flex-wrap gap-3 items-end mb-4">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-2)' }}>Facility</label>
            <select className="rounded-xl px-3.5 py-2.5 text-sm outline-none"
              style={{ background: 'var(--bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
              value={selectedFacility} onChange={e => setSelectedFacility(e.target.value)}
            >
              <option value="">Select…</option>
              {facilities.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-2)' }}>From (optional)</label>
            <input type="datetime-local" className="rounded-xl px-3.5 py-2.5 text-sm outline-none"
              style={{ background: 'var(--bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
              value={from} onChange={e => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-2)' }}>To (optional)</label>
            <input type="datetime-local" className="rounded-xl px-3.5 py-2.5 text-sm outline-none"
              style={{ background: 'var(--bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
              value={to} onChange={e => setTo(e.target.value)} />
          </div>
          <button onClick={loadFacilityReport} disabled={!selectedFacility || loading}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
            style={{ background: 'var(--accent)' }}
            onMouseEnter={e => { if (selectedFacility) e.currentTarget.style.background = 'var(--accent-hover)' }}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
          >
            Load Report
          </button>
        </div>

        {loading && <Spinner />}

        {report && !loading && (
          <div className="mt-2">
            <p className="text-sm font-semibold mb-3" style={{ color: 'var(--text)' }}>
              {report.facilityName}
              <span className="font-normal ml-2" style={{ color: 'var(--text-3)' }}>Head: {report.facilityHeadName}</span>
            </p>
            <StatGrid stats={mkStats(report)} />
          </div>
        )}
      </div>

      {/* Per-facility table */}
      {isAdmin && systemReport?.byFacility?.length > 0 && (
        <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
          <div className="px-6 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              Per-Facility Breakdown
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Facility', 'Head', 'Total', 'Unassigned', 'Assigned', 'In Progress', 'Closed', 'Rejected'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: 'var(--text-3)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {systemReport.byFacility.map((f, i) => (
                  <tr key={f.facilityId}
                    style={{ borderBottom: i < systemReport.byFacility.length - 1 ? '1px solid var(--border)' : 'none' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td className="px-4 py-3 font-medium" style={{ color: 'var(--text)' }}>{f.facilityName}</td>
                    <td className="px-4 py-3" style={{ color: 'var(--text-3)' }}>{f.facilityHeadName}</td>
                    <td className="px-4 py-3 font-semibold" style={{ color: 'var(--text)' }}>{f.total}</td>
                    <td className="px-4 py-3" style={{ color: '#6B7280' }}>{f.unassigned}</td>
                    <td className="px-4 py-3" style={{ color: '#2563EB' }}>{f.assigned}</td>
                    <td className="px-4 py-3" style={{ color: '#D97706' }}>{f.workInProgress}</td>
                    <td className="px-4 py-3" style={{ color: '#16A34A' }}>{f.closed}</td>
                    <td className="px-4 py-3" style={{ color: '#DC2626' }}>{f.rejected}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

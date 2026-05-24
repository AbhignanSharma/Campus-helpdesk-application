import { useEffect, useState } from 'react'
import api from '../api/axios'
import Spinner from '../components/Spinner'

const inputCls = "w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all"
const inputStyle = { background: 'var(--bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }

export default function AdminFacilities() {
  const [facilities, setFacilities] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', facilityHeadId: '' })
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [msg, setMsg] = useState('')

  function refresh() {
    return Promise.all([
      api.get('/facilities').then(r => setFacilities(r.data)),
      api.get('/admin/users').then(r => setUsers(r.data.filter(u => u.role === 'FACILITY_HEAD'))),
    ])
  }

  useEffect(() => { refresh().finally(() => setLoading(false)) }, [])

  async function handleCreate(e) {
    e.preventDefault()
    await api.post('/facilities', {
      name: form.name, description: form.description,
      facilityHeadId: form.facilityHeadId ? Number(form.facilityHeadId) : null,
    })
    setMsg('Facility created.')
    setCreating(false)
    setForm({ name: '', description: '', facilityHeadId: '' })
    await refresh()
  }

  async function handleUpdate(id) {
    await api.put(`/facilities/${id}`, {
      ...editForm,
      facilityHeadId: editForm.facilityHeadId ? Number(editForm.facilityHeadId) : null,
    })
    setMsg('Facility updated.')
    setEditId(null)
    await refresh()
  }

  async function handleDelete(id) {
    if (!confirm('Delete this facility?')) return
    await api.delete(`/facilities/${id}`)
    setMsg('Facility deleted.')
    await refresh()
  }

  if (loading) return <Spinner />

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 fade-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text)', letterSpacing: '-0.02em' }}>
            Facilities
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>{facilities.length} facilities</p>
        </div>
        <button onClick={() => setCreating(c => !c)}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
          style={{ background: creating ? '#6B7280' : 'var(--accent)' }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          {creating ? 'Cancel' : '+ Add Facility'}
        </button>
      </div>

      {msg && (
        <div className="rounded-xl px-4 py-2.5 text-sm mb-5 fade-in"
          style={{ background: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0' }}>
          ✓ {msg}
        </div>
      )}

      {creating && (
        <form onSubmit={handleCreate}
          className="rounded-2xl p-6 mb-6 space-y-4 fade-in"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
          <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>New Facility</p>
          {[
            { label: 'Name', key: 'name', type: 'text', required: true },
            { label: 'Description', key: 'description', type: 'text', required: false },
          ].map(({ label, key, type, required }) => (
            <div key={key}>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-2)' }}>{label}</label>
              <input type={type} required={required} className={inputCls} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
                value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-2)' }}>Facility Head (optional)</label>
            <select className={inputCls} style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
              value={form.facilityHeadId} onChange={e => setForm({ ...form, facilityHeadId: e.target.value })}>
              <option value="">Unassigned</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
            </select>
          </div>
          <button type="submit"
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'var(--accent)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
          >
            Create Facility
          </button>
        </form>
      )}

      <div className="space-y-3">
        {facilities.map(f => (
          <div key={f.id} className="rounded-2xl p-5 transition-all"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
            {editId === f.id ? (
              <div className="space-y-3">
                <input className={inputCls} style={inputStyle} placeholder="Name"
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                  value={editForm.name || ''} onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
                <input className={inputCls} style={inputStyle} placeholder="Description"
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                  value={editForm.description || ''} onChange={e => setEditForm({ ...editForm, description: e.target.value })} />
                <select className={inputCls} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                  value={editForm.facilityHeadId || ''}
                  onChange={e => setEditForm({ ...editForm, facilityHeadId: e.target.value })}>
                  <option value="">Unassigned</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <div className="flex gap-2">
                  <button onClick={() => handleUpdate(f.id)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
                    style={{ background: 'var(--accent)' }}>Save</button>
                  <button onClick={() => setEditId(null)}
                    className="px-4 py-2 rounded-xl text-sm font-medium"
                    style={{ background: 'var(--surface-2)', color: 'var(--text-2)' }}>Cancel</button>
                </div>
              </div>
            ) : (
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{f.name}</p>
                  {f.description && <p className="text-sm mt-0.5" style={{ color: 'var(--text-2)' }}>{f.description}</p>}
                  <p className="text-xs mt-1.5" style={{ color: 'var(--text-3)' }}>
                    Head: <span style={{ color: f.facilityHeadName ? 'var(--text-2)' : 'var(--text-3)' }}>
                      {f.facilityHeadName || 'Unassigned'}
                    </span>
                  </p>
                </div>
                <div className="flex gap-3 ml-4">
                  <button onClick={() => { setEditId(f.id); setEditForm({ name: f.name, description: f.description, facilityHeadId: f.facilityHeadId || '' }) }}
                    className="text-xs font-medium" style={{ color: 'var(--accent)' }}>Edit</button>
                  <button onClick={() => handleDelete(f.id)}
                    className="text-xs font-medium" style={{ color: '#DC2626' }}>Delete</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import api from '../api/axios'
import Spinner from '../components/Spinner'

const ROLES = ['FACILITY_HEAD', 'ASSIGNEE']

const ROLE_STYLE = {
  ADMIN: 'bg-rose-50 text-rose-600',
  FACILITY_HEAD: 'bg-violet-50 text-violet-600',
  ASSIGNEE: 'bg-sky-50 text-sky-600',
  REQUEST_CREATOR: 'bg-emerald-50 text-emerald-600',
}

const inputCls = "w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all"
const inputStyle = { background: 'var(--bg)', border: '1.5px solid var(--border)', color: 'var(--text)' }

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '', role: 'FACILITY_HEAD' })
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [msg, setMsg] = useState('')

  function refresh() {
    return api.get('/admin/users').then(r => setUsers(r.data))
  }

  useEffect(() => { refresh().finally(() => setLoading(false)) }, [])

  async function handleCreate(e) {
    e.preventDefault()
    const endpoint = form.role === 'FACILITY_HEAD' ? '/auth/admin/create-facility-head' : '/auth/admin/create-assignee'
    await api.post(endpoint, { name: form.name, email: form.email, password: form.password, department: form.department })
    setMsg('User created.')
    setCreating(false)
    setForm({ name: '', email: '', password: '', department: '', role: 'FACILITY_HEAD' })
    await refresh()
  }

  async function handleUpdate(id) {
    await api.put(`/admin/users/${id}`, editForm)
    setMsg('User updated.')
    setEditId(null)
    await refresh()
  }

  async function handleDelete(id) {
    if (!confirm('Delete this user?')) return
    await api.delete(`/admin/users/${id}`)
    setMsg('User deleted.')
    await refresh()
  }

  if (loading) return <Spinner />

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 fade-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text)', letterSpacing: '-0.02em' }}>Users</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>{users.length} accounts</p>
        </div>
        <button onClick={() => setCreating(c => !c)}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all"
          style={{ background: creating ? '#6B7280' : 'var(--accent)' }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          {creating ? 'Cancel' : '+ Create User'}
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
          className="rounded-2xl p-6 mb-6 grid grid-cols-2 gap-4 fade-in"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-2)' }}>Role</label>
            <select className={inputCls} style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
              value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              {ROLES.map(r => <option key={r}>{r.replace('_', ' ')}</option>)}
            </select>
          </div>
          {[
            { label: 'Full Name', key: 'name', type: 'text' },
            { label: 'Email', key: 'email', type: 'email' },
            { label: 'Password', key: 'password', type: 'password' },
            { label: 'Department', key: 'department', type: 'text' },
          ].map(({ label, key, type }) => (
            <div key={key}>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-2)' }}>{label}</label>
              <input type={type} required className={inputCls} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
                value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
          <div className="col-span-2">
            <button type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: 'var(--accent)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
            >
              Create User
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Name', 'Email', 'Role', 'Department', 'Enabled', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: 'var(--text-3)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u.id}
                style={{ borderBottom: i < users.length - 1 ? '1px solid var(--border)' : 'none' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {editId === u.id ? (
                  <>
                    <td className="px-4 py-2.5">
                      <input className="rounded-lg px-2.5 py-1.5 text-sm outline-none w-full"
                        style={inputStyle}
                        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                        onBlur={e => e.target.style.borderColor = 'var(--border)'}
                        value={editForm.name || ''} onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
                    </td>
                    <td className="px-4 py-2.5 text-xs" style={{ color: 'var(--text-3)' }}>{u.email}</td>
                    <td className="px-4 py-2.5 text-xs" style={{ color: 'var(--text-3)' }}>{u.role}</td>
                    <td className="px-4 py-2.5">
                      <input className="rounded-lg px-2.5 py-1.5 text-sm outline-none w-full"
                        style={inputStyle}
                        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                        onBlur={e => e.target.style.borderColor = 'var(--border)'}
                        value={editForm.department || ''} onChange={e => setEditForm({ ...editForm, department: e.target.value })} />
                    </td>
                    <td className="px-4 py-2.5">
                      <input type="checkbox" checked={editForm.enabled ?? true}
                        onChange={e => setEditForm({ ...editForm, enabled: e.target.checked })} />
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex gap-2">
                        <button onClick={() => handleUpdate(u.id)}
                          className="text-xs font-semibold px-2.5 py-1 rounded-lg"
                          style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
                          Save
                        </button>
                        <button onClick={() => setEditId(null)}
                          className="text-xs px-2.5 py-1 rounded-lg"
                          style={{ background: 'var(--surface-2)', color: 'var(--text-3)' }}>
                          Cancel
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3 font-medium" style={{ color: 'var(--text)' }}>{u.name}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-3)' }}>{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_STYLE[u.role] || 'bg-gray-100 text-gray-500'}`}>
                        {u.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-2)' }}>{u.department}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${u.enabled ? 'text-emerald-600' : 'text-gray-400'}`}>
                        {u.enabled ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => { setEditId(u.id); setEditForm({ name: u.name, department: u.department, enabled: u.enabled }) }}
                          className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                          Edit
                        </button>
                        <button onClick={() => handleDelete(u.id)}
                          className="text-xs font-medium" style={{ color: '#DC2626' }}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

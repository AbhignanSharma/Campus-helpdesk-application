import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'

const FIELDS = [
  { label: 'Full name', key: 'name', type: 'text', placeholder: 'Alex Johnson' },
  { label: 'Email address', key: 'email', type: 'email', placeholder: 'you@university.edu' },
  { label: 'Password', key: 'password', type: 'password', placeholder: '••••••••' },
  { label: 'Department', key: 'department', type: 'text', placeholder: 'e.g. Computer Science' },
]

const inputStyle = {
  background: 'var(--surface)',
  border: '1.5px solid var(--border)',
  color: 'var(--text)',
}

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/register', form)
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-sm fade-up">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white"
            style={{ background: 'var(--accent)' }}>OHD</div>
          <span className="font-semibold text-sm" style={{ color: 'var(--text)' }}>Campus Help Desk</span>
        </div>

        <div className="mb-8">
          <h1 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text)' }}>Create account</h1>
          <p className="text-sm" style={{ color: 'var(--text-2)' }}>Join as a request creator</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {FIELDS.map(({ label, key, type, placeholder }) => (
            <div key={key}>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>{label}</label>
              <input
                type={type} required placeholder={placeholder}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
                value={form[key]}
                onChange={e => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}

          {error && (
            <div className="rounded-xl px-3.5 py-2.5 text-sm"
              style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full rounded-xl py-2.5 text-sm font-semibold transition-all disabled:opacity-60 mt-2"
            style={{ background: 'var(--accent)', color: '#fff' }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'var(--accent-hover)' }}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="text-center text-sm mt-6" style={{ color: 'var(--text-3)' }}>
          Already have an account?{' '}
          <Link to="/login" className="font-medium" style={{ color: 'var(--accent)' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}

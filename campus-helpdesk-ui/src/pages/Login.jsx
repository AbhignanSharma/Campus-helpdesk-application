import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/login', form)
      const { token, name, email, role } = res.data
      login({ name, email, role }, token)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-96 shrink-0 p-10"
        style={{ background: 'var(--text)', color: '#fff' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
            style={{ background: 'var(--accent)', color: '#fff' }}>OHD</div>
          <span className="font-semibold text-sm">Campus Help Desk</span>
        </div>
        <div>
          <p className="font-display italic text-4xl leading-tight font-light mb-4" style={{ color: 'rgba(255,255,255,0.92)' }}>
            "One place for every campus service request."
          </p>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Submit, track, and resolve campus issues efficiently.
          </p>
        </div>
        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>© 2025 Campus OHD</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm fade-up">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text)' }}>Welcome back</h1>
            <p className="text-sm" style={{ color: 'var(--text-2)' }}>Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                Email address
              </label>
              <input
                type="email" required
                placeholder="you@university.edu"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all"
                style={{
                  background: 'var(--surface)',
                  border: '1.5px solid var(--border)',
                  color: 'var(--text)',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                Password
              </label>
              <input
                type="password" required
                placeholder="••••••••"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all"
                style={{
                  background: 'var(--surface)',
                  border: '1.5px solid var(--border)',
                  color: 'var(--text)',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
            </div>

            {error && (
              <div className="rounded-xl px-3.5 py-2.5 text-sm"
                style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full rounded-xl py-2.5 text-sm font-semibold transition-all disabled:opacity-60"
              style={{ background: 'var(--accent)', color: '#fff' }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'var(--accent-hover)' }}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: 'var(--text-3)' }}>
            New to OHD?{' '}
            <Link to="/register" className="font-medium" style={{ color: 'var(--accent)' }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

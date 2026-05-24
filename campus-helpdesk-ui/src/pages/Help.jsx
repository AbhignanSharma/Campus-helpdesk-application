import { useEffect, useState } from 'react'
import api from '../api/axios'
import Spinner from '../components/Spinner'

export default function Help() {
  const [index, setIndex] = useState({})
  const [topic, setTopic] = useState(null)
  const [loading, setLoading] = useState(true)
  const [topicLoading, setTopicLoading] = useState(false)

  useEffect(() => {
    api.get('/help').then(r => setIndex(r.data)).finally(() => setLoading(false))
  }, [])

  async function loadTopic(slug) {
    setTopicLoading(true)
    const r = await api.get(`/help/${slug}`)
    setTopic(r.data)
    setTopicLoading(false)
  }

  if (loading) return <Spinner />

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text)', letterSpacing: '-0.02em' }}>Help Center</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-2)' }}>Select a topic to get started</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-8">
        {Object.entries(index).map(([slug, title]) => {
          const active = topic?.topic === slug
          return (
            <button key={slug} onClick={() => loadTopic(slug)}
              className="text-left px-4 py-3 rounded-xl text-sm transition-all"
              style={{
                background: active ? 'var(--accent-light)' : 'var(--surface)',
                border: active ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                color: active ? 'var(--accent)' : 'var(--text)',
                fontWeight: active ? 600 : 400,
                boxShadow: active ? 'none' : 'var(--shadow-sm)',
              }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-light)' } }}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)' } }}
            >
              {title}
            </button>
          )
        })}
      </div>

      {topicLoading && <Spinner />}

      {topic && !topicLoading && (
        <div className="rounded-2xl p-6 fade-in"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)' }}>
          <h2 className="text-base font-semibold mb-5" style={{ color: 'var(--text)' }}>{topic.description}</h2>
          <ol className="space-y-3">
            {topic.steps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white mt-0.5"
                  style={{ background: 'var(--accent)', minWidth: '1.5rem' }}>
                  {i + 1}
                </span>
                <span className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

import { useState, useEffect } from 'react'
import { MessageSquare, Search, Filter, ExternalLink } from 'lucide-react'
import { getPosts } from '../api/client'

const PLATFORM_COLORS = {
  Twitter: 'bg-sky-500/20 text-sky-400 border-sky-500/30',
  Reddit:  'bg-orange-500/20 text-orange-400 border-orange-500/30',
  Forum:   'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
}

const CONDITIONS = ['All', 'Type 2 Diabetes', "Crohn's Disease", 'Hypertension', 'Rheumatoid Arthritis', 'Asthma', 'Psoriasis', 'Multiple Sclerosis']

export default function Posts() {
  const [posts, setPosts]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(null)
  const [search, setSearch]         = useState('')
  const [filterCondition, setFilter] = useState('All')
  const [filterPlatform, setPlatform] = useState('All')

  useEffect(() => {
    getPosts()
      .then(r => setPosts(r.data.posts ?? []))
      .catch(() => setError('Could not load posts. Make sure the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = posts.filter(p => {
    const matchSearch = search === '' || p.text?.toLowerCase().includes(search.toLowerCase())
    const matchCond   = filterCondition === 'All' || p.text?.includes(filterCondition)
    const matchPlat   = filterPlatform === 'All' || p.platform === filterPlatform
    return matchSearch && matchCond && matchPlat
  })

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold gradient-text">Social Media Posts</h1>
        <p className="text-slate-400 mt-1 text-sm">{posts.length} posts collected from Twitter, Reddit & health forums</p>
      </div>

      {/* Filters */}
      <div className="glass rounded-2xl p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            id="input-post-search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search posts…"
            className="w-full bg-surface border border-surface-border rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-500" />
          <select
            id="select-condition-filter"
            value={filterCondition}
            onChange={e => setFilter(e.target.value)}
            className="bg-surface border border-surface-border rounded-xl px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-brand-500"
          >
            {CONDITIONS.map(c => <option key={c}>{c}</option>)}
          </select>
          <select
            id="select-platform-filter"
            value={filterPlatform}
            onChange={e => setPlatform(e.target.value)}
            className="bg-surface border border-surface-border rounded-xl px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-brand-500"
          >
            {['All', 'Twitter', 'Reddit', 'Forum'].map(p => <option key={p}>{p}</option>)}
          </select>
        </div>

        <span className="text-slate-500 text-xs ml-auto">{filtered.length} results</span>
      </div>

      {error && <div className="glass rounded-2xl p-4 mb-4 border border-red-500/30 text-red-400 text-sm">⚠ {error}</div>}

      {loading ? (
        <div className="flex items-center justify-center h-64 text-slate-500">Loading posts…</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.slice(0, 60).map((post, i) => (
            <div
              key={post.post_id ?? i}
              className="glass rounded-2xl p-5 hover:border-brand-500/30 transition-all duration-200 animate-slide-up group"
              style={{ animationDelay: `${Math.min(i * 20, 300)}ms` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare size={14} className="text-brand-400" />
                  <span className="text-xs text-slate-400 font-mono">{post.user_id}</span>
                </div>
                <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${PLATFORM_COLORS[post.platform] ?? 'bg-slate-500/20 text-slate-400 border-slate-500/30'}`}>
                  {post.platform}
                </span>
              </div>
              <p className="text-slate-200 text-sm leading-relaxed">{post.text}</p>
              {post.location && (
                <p className="text-xs text-slate-500 mt-3 flex items-center gap-1">
                  📍 {post.location}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {filtered.length > 60 && (
        <p className="text-center text-slate-500 text-sm mt-6">Showing 60 of {filtered.length} posts. Refine your search to see more.</p>
      )}
    </div>
  )
}

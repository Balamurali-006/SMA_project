import { useState, useEffect } from 'react'
import { FlaskConical, MapPin, CheckCircle, Search } from 'lucide-react'
import { getTrials } from '../api/client'

const STATUS_STYLE = {
  'Recruiting':                'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  'Not yet recruiting':        'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  'Active, not recruiting':    'bg-slate-500/15 text-slate-400 border-slate-500/30',
}

const CONDITION_COLORS = {
  'Type 2 Diabetes':      'bg-indigo-500/15 text-indigo-300',
  "Crohn's Disease":      'bg-orange-500/15 text-orange-300',
  'Hypertension':         'bg-red-500/15 text-red-300',
  'Rheumatoid Arthritis': 'bg-amber-500/15 text-amber-300',
  'Asthma':               'bg-cyan-500/15 text-cyan-300',
  'Psoriasis':            'bg-pink-500/15 text-pink-300',
  'Multiple Sclerosis':   'bg-purple-500/15 text-purple-300',
}

export default function Trials() {
  const [trials, setTrials] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    getTrials()
      .then(r => setTrials(r.data.trials ?? []))
      .catch(() => setError('Could not load trials. Make sure the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  const conditions = ['All', ...new Set(trials.map(t => t.condition))]

  const filtered = trials.filter(t => {
    const matchS = search === '' || t.title?.toLowerCase().includes(search.toLowerCase())
    const matchC = filter === 'All' || t.condition === filter
    return matchS && matchC
  })

  const parseJson = (str) => {
    try { return JSON.parse(str) } catch { return {} }
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold gradient-text">Clinical Trials</h1>
        <p className="text-slate-400 mt-1 text-sm">{trials.length} active trials available for patient matching</p>
      </div>

      {/* Filters */}
      <div className="glass rounded-2xl p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            id="input-trial-search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search trials…"
            className="w-full bg-surface border border-surface-border rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors"
          />
        </div>
        <select
          id="select-trial-condition"
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="bg-surface border border-surface-border rounded-xl px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-brand-500"
        >
          {conditions.map(c => <option key={c}>{c}</option>)}
        </select>
        <span className="text-slate-500 text-xs">{filtered.length} results</span>
      </div>

      {error && <div className="glass rounded-2xl p-4 mb-4 border border-red-500/30 text-red-400 text-sm">⚠ {error}</div>}

      {loading ? (
        <div className="flex items-center justify-center h-64 text-slate-500">Loading trials…</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((trial, i) => {
            const inc = parseJson(trial.inclusion_criteria)
            const exc = parseJson(trial.exclusion_criteria)
            return (
              <div
                key={trial.trial_id}
                className="glass rounded-2xl p-5 flex flex-col gap-3 hover:border-brand-500/30 transition-all duration-200 animate-slide-up"
                style={{ animationDelay: `${Math.min(i * 40, 400)}ms` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FlaskConical size={16} className="text-brand-400 shrink-0 mt-0.5" />
                    <span className="text-xs font-mono text-slate-500">{trial.trial_id}</span>
                  </div>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full border shrink-0 ${STATUS_STYLE[trial.status] ?? 'bg-slate-500/15 text-slate-400 border-slate-500/30'}`}>
                    {trial.status}
                  </span>
                </div>

                <h3 className="text-white font-semibold text-sm leading-snug">{trial.title}</h3>

                <span className={`text-xs px-2.5 py-1 rounded-lg font-medium w-fit ${CONDITION_COLORS[trial.condition] ?? 'bg-slate-500/15 text-slate-300'}`}>
                  {trial.condition}
                </span>

                <div className="text-xs text-slate-400 space-y-1.5 mt-1">
                  {inc.min_age !== undefined && (
                    <p><span className="text-slate-500">Age:</span> {inc.min_age}–{inc.max_age} yrs</p>
                  )}
                  {exc.medications?.length > 0 && (
                    <p><span className="text-slate-500">Excludes:</span> {exc.medications.join(', ')}</p>
                  )}
                  <p className="flex items-center gap-1">
                    <MapPin size={11} className="text-slate-500" />
                    {trial.location}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

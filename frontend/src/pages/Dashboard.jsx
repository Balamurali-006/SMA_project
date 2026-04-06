import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts'
import {
  Users, Activity, FlaskConical, CheckCircle, TrendingUp, RefreshCw
} from 'lucide-react'
import { getDashboard } from '../api/client'

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c084fc', '#e879f9']

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="glass rounded-2xl p-5 flex items-center gap-4 animate-slide-up hover:border-brand-500/30 transition-all duration-300">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-3xl font-bold text-white">{value?.toLocaleString() ?? '—'}</p>
        <p className="text-sm text-slate-400 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

function FunnelBar({ label, value, max, color }) {
  const pct = max ? Math.round((value / max) * 100) : 0
  return (
    <div className="mb-4">
      <div className="flex justify-between text-sm mb-1.5">
        <span className="text-slate-300">{label}</span>
        <span className="text-white font-semibold">{value?.toLocaleString()}</span>
      </div>
      <div className="h-2.5 bg-surface-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bar-animate"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="glass rounded-xl px-4 py-2 text-sm">
        <p className="text-slate-300">{payload[0].payload.name}</p>
        <p className="text-white font-bold">{payload[0].value} patients</p>
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  const fetch = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getDashboard()
      setStats(res.data)
    } catch (e) {
      setError('Could not reach the backend. Make sure the FastAPI server is running on port 8000.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetch() }, [])

  const funnel = stats?.funnel ?? {}
  const topConditions = (stats?.top_conditions ?? []).map(([name, count]) => ({ name, count }))

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Recruitment Dashboard</h1>
          <p className="text-slate-400 mt-1 text-sm">Real-time clinical trial recruitment funnel powered by social media NLP</p>
        </div>
        <button
          onClick={fetch}
          id="btn-refresh-dashboard"
          className="flex items-center gap-2 glass px-4 py-2 rounded-xl text-slate-300 hover:text-white hover:border-brand-500/40 transition-all text-sm"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="glass rounded-2xl p-4 mb-6 border border-red-500/30 text-red-400 text-sm">
          ⚠ {error}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Activity}     label="Posts Scanned"       value={funnel.posts_scanned}       color="bg-brand-600"         />
        <StatCard icon={Users}        label="Profiles Extracted"  value={funnel.profiles_extracted}  color="bg-violet-600"         />
        <StatCard icon={TrendingUp}   label="Matches Found"       value={funnel.matches_found}       color="bg-purple-600"         />
        <StatCard icon={CheckCircle}  label="Enrolled (Mock)"     value={funnel.enrolled}            color="bg-fuchsia-600"        />
      </div>

      {/* Funnel + Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Funnel */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <FlaskConical size={18} className="text-brand-400" />
            <h2 className="font-semibold text-white">Recruitment Funnel</h2>
          </div>
          <FunnelBar label="Posts Scanned"      value={funnel.posts_scanned}      max={funnel.posts_scanned}      color="#6366f1" />
          <FunnelBar label="Profiles Extracted" value={funnel.profiles_extracted} max={funnel.posts_scanned}      color="#8b5cf6" />
          <FunnelBar label="Matches Found"      value={funnel.matches_found}      max={funnel.posts_scanned}      color="#a78bfa" />
          <FunnelBar label="Contacted"          value={funnel.contacted}          max={funnel.posts_scanned}      color="#c084fc" />
          <FunnelBar label="Enrolled"           value={funnel.enrolled}           max={funnel.posts_scanned}      color="#e879f9" />
        </div>

        {/* Top Conditions Bar chart */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={18} className="text-brand-400" />
            <h2 className="font-semibold text-white">Top Patient Conditions</h2>
          </div>
          {loading ? (
            <div className="flex items-center justify-center h-48 text-slate-500 text-sm">Loading…</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topConditions} layout="vertical" barCategoryGap="25%">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2535" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" width={140} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.08)' }} />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {topConditions.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}

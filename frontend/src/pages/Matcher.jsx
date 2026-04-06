import { useState } from 'react'
import { Wand2, User, Stethoscope, Pill, MapPin, Heart, ChevronRight, AlertCircle } from 'lucide-react'
import { processPost, matchPatient } from '../api/client'

const SCORE_COLOR = (score) => {
  if (score >= 80) return 'text-emerald-400'
  if (score >= 60) return 'text-yellow-400'
  return 'text-orange-400'
}

const SCORE_BG = (score) => {
  if (score >= 80) return 'bg-emerald-500'
  if (score >= 60) return 'bg-yellow-500'
  return 'bg-orange-500'
}

const PLATFORMS = ['Twitter', 'Reddit', 'Forum']
const LOCATIONS = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Diego', 'Dallas', 'San Jose', 'Chennai', 'London', 'Toronto']

const SAMPLE_POSTS = [
  { text: "I'm a 35yo woman dealing with Type 2 Diabetes. The fatigue and frequent urination are getting unbearable. Taking metformin.", location: "Chennai" },
  { text: "45 year old man here. Been managing Crohn's Disease for 5 years. Currently on humira. Looking for new treatments in New York.", location: "New York" },
  { text: "Anyone else with Rheumatoid Arthritis struggling with joint pain and stiffness? 52yo female taking methotrexate, Chicago.", location: "Chicago" },
]

export default function Matcher() {
  const [form, setForm] = useState({
    user_id: `anon_${Math.random().toString(36).slice(2, 8)}`,
    platform: 'Reddit',
    location: 'Chennai',
    text: '',
  })
  const [profile, setProfile] = useState(null)
  const [matches, setMatches] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const run = async () => {
    if (!form.text.trim()) return
    setLoading(true)
    setError(null)
    setProfile(null)
    setMatches(null)
    try {
      const profRes = await processPost(form)
      setProfile(profRes.data)
      const matchRes = await matchPatient(form.user_id)
      setMatches(matchRes.data.matches ?? [])
    } catch (e) {
      setError(e?.response?.data?.detail ?? 'Backend error. Make sure the FastAPI server is running on port 8000.')
    } finally {
      setLoading(false)
    }
  }

  const loadSample = (s) => setForm(f => ({ ...f, text: s.text, location: s.location }))

  return (
    <div className="animate-fade-in max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold gradient-text">Patient Matcher</h1>
        <p className="text-slate-400 mt-1 text-sm">Paste a social media post → extract a patient profile → match to clinical trials</p>
      </div>

      {/* Sample snippets */}
      <div className="mb-5">
        <p className="text-xs text-slate-500 mb-2 uppercase tracking-wide">Try a sample post:</p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_POSTS.map((s, i) => (
            <button
              key={i}
              id={`btn-sample-${i}`}
              onClick={() => loadSample(s)}
              className="glass text-xs px-3 py-1.5 rounded-lg text-slate-300 hover:text-white hover:border-brand-500/40 transition-all"
            >
              Sample {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Input form */}
      <div className="glass rounded-2xl p-6 mb-6 space-y-4">
        <textarea
          id="input-post-text"
          rows={4}
          value={form.text}
          onChange={e => set('text', e.target.value)}
          placeholder="Paste or type a social media post about a health condition…"
          className="w-full bg-surface border border-surface-border rounded-xl p-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors resize-none"
        />

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Platform</label>
            <select
              id="select-platform"
              value={form.platform}
              onChange={e => set('platform', e.target.value)}
              className="w-full bg-surface border border-surface-border rounded-xl px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-brand-500"
            >
              {PLATFORMS.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Location</label>
            <select
              id="select-location"
              value={form.location}
              onChange={e => set('location', e.target.value)}
              className="w-full bg-surface border border-surface-border rounded-xl px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-brand-500"
            >
              {LOCATIONS.map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button
              id="btn-analyze-post"
              onClick={run}
              disabled={loading || !form.text.trim()}
              className="w-full btn-primary text-white font-semibold text-sm py-2.5 px-6 rounded-xl flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="animate-spin text-lg">⟳</span>
              ) : (
                <><Wand2 size={15} /> Analyze & Match</>
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="glass rounded-2xl p-4 mb-5 border border-red-500/30 flex items-start gap-3 text-red-400 text-sm">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      {/* Results */}
      {profile && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up">
          {/* Extracted Profile */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <User size={17} className="text-brand-400" />
              <h2 className="font-semibold text-white">Extracted Patient Profile</h2>
            </div>
            <div className="space-y-3 text-sm">
              {[
                { icon: Stethoscope, label: 'Condition',   value: profile.condition },
                { icon: User,        label: 'Age Range',   value: profile.age_range ?? 'Not detected' },
                { icon: User,        label: 'Gender',      value: profile.gender ?? 'Not detected' },
                { icon: Pill,        label: 'Medications', value: profile.medications?.join(', ') || 'None detected' },
                { icon: Heart,       label: 'Symptoms',    value: profile.symptoms?.join(', ') || 'None detected' },
                { icon: MapPin,      label: 'Location',    value: profile.location || 'Unknown' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <Icon size={14} className="text-slate-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-500 text-xs">{label}: </span>
                    <span className="text-slate-200">{value}</span>
                  </div>
                </div>
              ))}
              <div className="pt-2">
                <span className="text-xs text-slate-500">Sentiment: </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  profile.sentiment === 'Positive' ? 'bg-emerald-500/20 text-emerald-400' :
                  profile.sentiment === 'Negative' ? 'bg-red-500/20 text-red-400' :
                                                     'bg-slate-500/20 text-slate-400'
                }`}>{profile.sentiment}</span>
              </div>
            </div>
          </div>

          {/* Matched Trials */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <ChevronRight size={17} className="text-brand-400" />
              <h2 className="font-semibold text-white">Matched Trials</h2>
              <span className="ml-auto text-xs text-brand-400 bg-brand-500/15 px-2 py-0.5 rounded-full">{matches?.length ?? 0} found</span>
            </div>

            {matches?.length === 0 ? (
              <p className="text-slate-500 text-sm">No trials matched this patient profile. Try a post with a specific condition.</p>
            ) : (
              <div className="space-y-4">
                {matches?.map((m, i) => (
                  <div key={i} className="bg-surface-hover rounded-xl p-4 border border-surface-border hover:border-brand-500/30 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-slate-500">{m.matched_trial}</span>
                      <span className={`text-lg font-bold ${SCORE_COLOR(m.fit_score)}`}>{m.fit_score}%</span>
                    </div>
                    <p className="text-white text-sm font-medium mb-2">{m.trial_name}</p>
                    <div className="h-1.5 bg-surface-border rounded-full overflow-hidden mb-3">
                      <div
                        className={`h-full rounded-full bar-animate ${SCORE_BG(m.fit_score)}`}
                        style={{ width: `${m.fit_score}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {m.match_reasons?.map((r, j) => (
                        <span key={j} className="text-xs bg-brand-500/10 text-brand-300 border border-brand-500/20 px-2 py-0.5 rounded-full">{r}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

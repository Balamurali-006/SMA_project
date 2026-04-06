import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, MessageSquare, FlaskConical, Wand2, Activity, ChevronRight } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import Posts     from './pages/Posts'
import Trials    from './pages/Trials'
import Matcher   from './pages/Matcher'

const NAV = [
  { to: '/',        icon: LayoutDashboard, label: 'Dashboard'   },
  { to: '/posts',   icon: MessageSquare,   label: 'Posts'        },
  { to: '/trials',  icon: FlaskConical,    label: 'Trials'       },
  { to: '/matcher', icon: Wand2,           label: 'Matcher'      },
]

function Sidebar() {
  return (
    <aside className="w-64 shrink-0 h-screen sticky top-0 flex flex-col glass border-r border-surface-border">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-surface-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-lg shadow-brand-500/25">
            <Activity size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-sm leading-tight">TrialMatch</h1>
            <p className="text-slate-500 text-xs">Clinical Recruitment AI</p>
          </div>
        </div>
      </div>

      {/* Status pill */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 pulse-dot" />
          <span className="text-xs text-emerald-400">Backend API Live</span>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 pt-3 space-y-1">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            id={`nav-${label.toLowerCase()}`}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
               ${isActive
                 ? 'nav-active text-white'
                 : 'text-slate-400 hover:text-white hover:bg-surface-hover'
               }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={17} className={isActive ? 'text-brand-400' : 'text-slate-500 group-hover:text-slate-300'} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight size={13} className="text-brand-400" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-surface-border">
        <p className="text-xs text-slate-600">SMA Project v1.0</p>
        <p className="text-xs text-slate-600 mt-0.5">FastAPI + React + spaCy</p>
      </div>
    </aside>
  )
}

function Layout() {
  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-8 py-8">
          <Routes>
            <Route path="/"        element={<Dashboard />} />
            <Route path="/posts"   element={<Posts />}     />
            <Route path="/trials"  element={<Trials />}    />
            <Route path="/matcher" element={<Matcher />}   />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}

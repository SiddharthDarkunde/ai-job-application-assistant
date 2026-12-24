import { NavLink, Outlet } from 'react-router-dom'

const nav = [
  { to: '/', label: 'Dashboard' },
  { to: '/jobs', label: 'Job Search' },
  { to: '/recommended', label: 'Recommended' },
  { to: '/saved', label: 'Saved Jobs' },
  { to: '/resumes', label: 'Resumes' },
  { to: '/customize', label: 'AI Resume Customize' },
  { to: '/cover-letter', label: 'Cover Letter' },
  { to: '/prepare', label: 'Application Prep' },
  { to: '/tracker', label: 'Tracker' },
  { to: '/calendar', label: 'Calendar / Follow-ups' },
  { to: '/profile', label: 'Profile Settings' },
  { to: '/sources', label: 'Job Sources' },
  { to: '/ai-settings', label: 'AI Settings' },
  { to: '/settings', label: 'General Settings' },
]

export function Layout() {
  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="w-64 bg-slate-900 text-slate-100 p-4 hidden md:block">
        <div className="text-lg font-semibold mb-1">AI Job Assistant</div>
        <div className="text-xs text-slate-400 mb-6">Local-first. Manual apply only.</div>
        <nav className="space-y-1">
          {nav.map(n => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'}
              className={({isActive}) => `block px-3 py-2 rounded text-sm ${isActive ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-200'}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 min-w-0">
        <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-semibold text-slate-800">Job Search & Application Assistant</h1>
            <p className="text-xs text-slate-500">No auto-submit. No CAPTCHA/login bypass. You stay in control.</p>
          </div>
        </header>
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

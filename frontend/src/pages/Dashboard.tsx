import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const [data, setData] = useState<any>(null)
  const [err, setErr] = useState('')
  useEffect(() => { api('/dashboard').then(setData).catch(e=>setErr(e.message)) }, [])
  if (err) return <div className="text-red-600">Error: {err}</div>
  if (!data) return <div>Loading dashboard...</div>
  const s = data.stats || {}
  const cards = [
    ['Total jobs', s.totalJobs], ['New jobs (24h)', s.newJobs], ['Matching jobs (60+)', s.matchingJobs], ['Saved jobs', s.savedJobs],
    ['Prepared', s.prepared], ['Submitted', s.submitted], ['Interviews', s.interviews], ['Offers', s.offers], ['Rejections', s.rejections]
  ]
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {cards.map(([label, value]) => (
          <div key={String(label)} className="bg-white rounded-lg border p-4">
            <div className="text-xs text-slate-500">{label}</div>
            <div className="text-2xl font-semibold mt-1">{value ?? 0}</div>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border p-4">
          <div className="flex justify-between mb-3"><h2 className="font-semibold">Recent Jobs</h2><Link to="/jobs" className="text-blue-600 text-sm">View all</Link></div>
          <div className="space-y-2">
            {(data.recentJobs||[]).map((j:any)=>(<Link key={j.id} to={`/jobs/${j.id}`} className="block p-3 rounded border hover:bg-slate-50">
              <div className="font-medium text-sm">{j.title}</div>
              <div className="text-xs text-slate-500">{j.company} • {j.location} • {j.sourceName}</div>
            </Link>))}
            {!data.recentJobs?.length && <div className="text-sm text-slate-500">No jobs yet. Go to Job Search and fetch jobs.</div>}
          </div>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <div className="flex justify-between mb-3"><h2 className="font-semibold">Best Matches</h2><Link to="/recommended" className="text-blue-600 text-sm">View all</Link></div>
          <div className="space-y-2">
            {(data.bestMatches||[]).map((m:any)=>(<Link key={m.id} to={`/jobs/${m.jobId}`} className="block p-3 rounded border hover:bg-slate-50">
              <div className="flex justify-between"><div className="font-medium text-sm">{m.job?.title}</div><span className="text-sm font-semibold text-green-700">{m.overallScore}%</span></div>
              <div className="text-xs text-slate-500">{m.job?.company} • {m.job?.location}</div>
            </Link>))}
            {!data.bestMatches?.length && <div className="text-sm text-slate-500">No matches yet. Open a job and click "Calculate Match".</div>}
          </div>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border p-4">
          <h2 className="font-semibold mb-3">Upcoming Interviews</h2>
          {(data.upcomingInterviews||[]).map((a:any)=>(<div key={a.id} className="text-sm border-b py-2"><div className="font-medium">{a.job?.title} - {a.job?.company}</div><div className="text-slate-500">{a.interviewDate ? new Date(a.interviewDate).toLocaleString() : ''}</div></div>))}
          {!data.upcomingInterviews?.length && <div className="text-sm text-slate-500">No interviews scheduled.</div>}
        </div>
        <div className="bg-white rounded-lg border p-4">
          <h2 className="font-semibold mb-3">Follow-ups</h2>
          {(data.followUps||[]).map((a:any)=>(<div key={a.id} className="text-sm border-b py-2"><div className="font-medium">{a.job?.title} - {a.job?.company}</div><div className="text-slate-500">Follow up: {a.followUpDate ? new Date(a.followUpDate).toLocaleDateString() : ''}</div></div>))}
          {!data.followUps?.length && <div className="text-sm text-slate-500">No follow-ups scheduled.</div>}
        </div>
      </div>
    </div>
  )
}

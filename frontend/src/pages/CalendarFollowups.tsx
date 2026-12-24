import { useEffect, useState } from 'react'
import { api } from '../lib/api'
export default function CalendarFollowups() {
  const [apps,setApps]=useState<any[]>([])
  useEffect(()=>{ api<any[]>('/applications').then(setApps) },[])
  const interviews = apps.filter(a=>a.interviewDate).sort((a,b)=>new Date(a.interviewDate).getTime()-new Date(b.interviewDate).getTime())
  const followups = apps.filter(a=>a.followUpDate).sort((a,b)=>new Date(a.followUpDate).getTime()-new Date(b.followUpDate).getTime())
  return <div className="space-y-4">
    <h2 className="text-xl font-semibold">Calendar & Follow-ups</h2>
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white border rounded-lg p-4"><h3 className="font-semibold mb-3">Upcoming Interviews</h3>
        {interviews.map(a=>(<div key={a.id} className="border-b py-2 text-sm"><div className="font-medium">{a.job?.title} - {a.job?.company}</div><div className="text-slate-600">{new Date(a.interviewDate).toLocaleString()}</div><div className="text-xs text-slate-500">Status: {a.status}</div></div>))}
        {!interviews.length && <div className="text-sm text-slate-500">No interviews scheduled. Add interview dates in the Tracker.</div>}
      </div>
      <div className="bg-white border rounded-lg p-4"><h3 className="font-semibold mb-3">Follow-up Reminders</h3>
        {followups.map(a=>(<div key={a.id} className="border-b py-2 text-sm"><div className="font-medium">{a.job?.title} - {a.job?.company}</div><div className="text-slate-600">Follow up: {new Date(a.followUpDate).toLocaleDateString()}</div><div className="text-xs text-slate-500">Status: {a.status}</div></div>))}
        {!followups.length && <div className="text-sm text-slate-500">No follow-ups scheduled.</div>}
      </div>
    </div>
  </div>
}

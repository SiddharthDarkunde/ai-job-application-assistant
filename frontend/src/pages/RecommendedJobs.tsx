import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { Link } from 'react-router-dom'

export default function RecommendedJobs() {
  const [jobs, setJobs] = useState<any[]>([])
  useEffect(()=>{ api<any>('/jobs').then(r=>{ setJobs((r.jobs||[]).filter((j:any)=> (j.matches?.[0]?.overallScore||0) >= 60).sort((a:any,b:any)=>(b.matches?.[0]?.overallScore||0)-(a.matches?.[0]?.overallScore||0))) }) },[])
  return <div className="space-y-4">
    <h2 className="text-xl font-semibold">Recommended Jobs (60%+ match)</h2>
    <div className="bg-white border rounded-lg overflow-hidden">
      <table className="w-full text-sm"><thead className="bg-slate-50 border-b"><tr><th className="p-3 text-left">Title</th><th className="p-3 text-left">Company</th><th className="p-3 text-left">Location</th><th className="p-3 text-left">Score</th></tr></thead>
      <tbody>{jobs.map(j=>(<tr key={j.id} className="border-b"><td className="p-3"><Link className="text-blue-700" to={`/jobs/${j.id}`}>{j.title}</Link></td><td className="p-3">{j.company}</td><td className="p-3">{j.location}</td><td className="p-3 font-semibold text-green-700">{j.matches?.[0]?.overallScore}%</td></tr>))}
      {!jobs.length && <tr><td className="p-4 text-slate-500" colSpan={4}>No recommended jobs yet. Calculate matches from Job Search/Job Details.</td></tr>}</tbody></table>
    </div>
  </div>
}

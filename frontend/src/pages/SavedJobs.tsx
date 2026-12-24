import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { Link } from 'react-router-dom'
export default function SavedJobs() {
  const [jobs,setJobs]=useState<any[]>([])
  const load=()=>api<any>('/jobs?saved=true').then(r=>setJobs(r.jobs||[]))
  useEffect(()=>{load()},[])
  const unsave=async(id:number)=>{ await api(`/jobs/${id}/save`,{method:'DELETE'}); load() }
  return <div className="space-y-4"><h2 className="text-xl font-semibold">Saved Jobs</h2>
    <div className="bg-white border rounded-lg overflow-hidden"><table className="w-full text-sm"><thead className="bg-slate-50 border-b"><tr><th className="p-3 text-left">Title</th><th className="p-3 text-left">Company</th><th className="p-3 text-left">Source</th><th className="p-3">Action</th></tr></thead>
    <tbody>{jobs.map(j=>(<tr key={j.id} className="border-b"><td className="p-3"><Link className="text-blue-700" to={`/jobs/${j.id}`}>{j.title}</Link></td><td className="p-3">{j.company}</td><td className="p-3">{j.sourceName}</td><td className="p-3 text-right"><button onClick={()=>unsave(j.id)} className="px-2 py-1 border rounded text-xs">Remove</button></td></tr>))}
    {!jobs.length && <tr><td className="p-4 text-slate-500" colSpan={4}>No saved jobs.</td></tr>}</tbody></table></div></div>
}

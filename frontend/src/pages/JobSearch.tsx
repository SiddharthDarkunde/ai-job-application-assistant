import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { Link } from 'react-router-dom'

export default function JobSearch() {
  const [filters, setFilters] = useState({ q:'', location:'', source:'', workMode:'', company:'', minMatch:'' })
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const search = async () => {
    setLoading(true); setMsg('')
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([k,v]) => { if(v) params.set(k, String(v)) })
      const r: any = await api(`/jobs/search?${params.toString()}`)
      setData(r); setMsg(`Fetched ${r.fetchedNew || 0} new jobs from sources. Showing ${r.total} total in DB.`)
    } catch(e:any){ setMsg('Error: '+e.message) } finally { setLoading(false) }
  }
  useEffect(()=>{ search() }, [])
  const save = async (id:number) => { await api(`/jobs/${id}/save`, {method:'POST', body: JSON.stringify({})}); search() }
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Job Search</h2>
      <div className="bg-white border rounded-lg p-4 grid md:grid-cols-3 lg:grid-cols-6 gap-3">
        <input className="border rounded px-3 py-2 text-sm" placeholder="Job title / keywords" value={filters.q} onChange={e=>setFilters({...filters,q:e.target.value})} />
        <input className="border rounded px-3 py-2 text-sm" placeholder="Location" value={filters.location} onChange={e=>setFilters({...filters,location:e.target.value})} />
        <input className="border rounded px-3 py-2 text-sm" placeholder="Company" value={filters.company} onChange={e=>setFilters({...filters,company:e.target.value})} />
        <select className="border rounded px-3 py-2 text-sm" value={filters.workMode} onChange={e=>setFilters({...filters,workMode:e.target.value})}>
          <option value="">Any work mode</option><option value="remote">Remote</option><option value="hybrid">Hybrid</option><option value="onsite">On-site</option>
        </select>
        <select className="border rounded px-3 py-2 text-sm" value={filters.source} onChange={e=>setFilters({...filters,source:e.target.value})}>
          <option value="">All sources</option><option value="Remotive">Remotive</option><option value="Adzuna">Adzuna</option><option value="Greenhouse">Greenhouse</option><option value="Lever">Lever</option>
        </select>
        <button onClick={search} className="bg-blue-600 text-white rounded px-4 py-2 text-sm">{loading?'Searching...':'Search'}</button>
      </div>
      {msg && <div className="text-sm text-slate-600">{msg}</div>}
      {data?.errors?.length>0 && <div className="text-sm text-amber-700">Some sources had errors: {data.errors.map((e:any)=>`${e.source}: ${e.message}`).join('; ')}</div>}
      <div className="bg-white border rounded-lg p-4">
        <h3 className="font-medium mb-2">Manual source search links (no auto-scraping)</h3>
        <div className="flex flex-wrap gap-2">
          {(data?.searchLinks||[]).map((l:any)=>(<a key={l.key} href={l.url} target="_blank" rel="noreferrer" className="text-sm px-3 py-1 rounded border bg-slate-50 hover:bg-slate-100">{l.name} search</a>))}
        </div>
        <p className="text-xs text-slate-500 mt-2">LinkedIn/Naukri/Indeed/Glassdoor: use these links manually and import jobs via the manual import section below.</p>
      </div>
      <ManualImport onImported={search} />
      <div className="bg-white border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b"><tr>
            <th className="text-left p-3">Title</th><th className="text-left p-3">Company</th><th className="text-left p-3">Location</th><th className="text-left p-3">Source</th><th className="text-left p-3">Match</th><th className="p-3">Actions</th>
          </tr></thead>
          <tbody>
            {(data?.jobs||[]).map((j:any)=>(<tr key={j.id} className="border-b hover:bg-slate-50">
              <td className="p-3"><Link className="text-blue-700 hover:underline" to={`/jobs/${j.id}`}>{j.title}</Link></td>
              <td className="p-3">{j.company}</td><td className="p-3">{j.location}</td><td className="p-3">{j.sourceName}</td>
              <td className="p-3">{j.matches?.[0]?.overallScore != null ? `${j.matches[0].overallScore}%` : '-'}</td>
              <td className="p-3 text-right space-x-2">
                <button onClick={()=>save(j.id)} className="px-2 py-1 border rounded text-xs">{j.saved ? 'Saved' : 'Save'}</button>
                <a href={j.url} target="_blank" rel="noreferrer" className="px-2 py-1 border rounded text-xs">Open</a>
              </td>
            </tr>))}
            {!data?.jobs?.length && <tr><td className="p-4 text-slate-500" colSpan={6}>No jobs found. Try searching (Remotive works without API key) or import manually.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ManualImport({onImported}:{onImported:()=>void}) {
  const [f,setF]=useState({sourceName:'LinkedIn',title:'',company:'',location:'',url:'',description:'',employmentType:''})
  const [msg,setMsg]=useState('')
  const submit=async(e:any)=>{e.preventDefault(); setMsg(''); try{ await api('/jobs/import',{method:'POST', body: JSON.stringify(f)}); setMsg('Imported.'); setF({...f,title:'',company:'',location:'',url:'',description:''}); onImported()}catch(err:any){setMsg('Error: '+err.message)} }
  return <form onSubmit={submit} className="bg-white border rounded-lg p-4 space-y-3">
    <h3 className="font-medium">Manual job import (for LinkedIn/Naukri/Indeed/Glassdoor or any URL)</h3>
    <div className="grid md:grid-cols-3 gap-3">
      <input className="border rounded px-3 py-2 text-sm" placeholder="Source (e.g. LinkedIn)" value={f.sourceName} onChange={e=>setF({...f,sourceName:e.target.value})}/>
      <input className="border rounded px-3 py-2 text-sm" placeholder="Job title *" value={f.title} onChange={e=>setF({...f,title:e.target.value})} required/>
      <input className="border rounded px-3 py-2 text-sm" placeholder="Company" value={f.company} onChange={e=>setF({...f,company:e.target.value})}/>
      <input className="border rounded px-3 py-2 text-sm" placeholder="Location" value={f.location} onChange={e=>setF({...f,location:e.target.value})}/>
      <input className="border rounded px-3 py-2 text-sm" placeholder="Job URL *" value={f.url} onChange={e=>setF({...f,url:e.target.value})} required/>
      <input className="border rounded px-3 py-2 text-sm" placeholder="Employment type" value={f.employmentType} onChange={e=>setF({...f,employmentType:e.target.value})}/>
    </div>
    <textarea className="border rounded px-3 py-2 text-sm w-full" rows={3} placeholder="Job description (paste here for better AI matching)" value={f.description} onChange={e=>setF({...f,description:e.target.value})}/>
    <div className="flex items-center gap-3"><button className="bg-slate-800 text-white rounded px-4 py-2 text-sm">Import Job</button><span className="text-sm text-slate-600">{msg}</span></div>
  </form>
}




import { useEffect, useState } from 'react'
import { api } from '../lib/api'

const statuses = ['Interested','Saved','Preparing','Applied','Assessment','Interview','Offer','Rejected','Withdrawn']

export default function ApplicationTracker() {
  const [apps,setApps]=useState<any[]>([]); const [jobs,setJobs]=useState<any[]>([])
  const [form,setForm]=useState({jobId:'',status:'Interested',notes:'',appliedDate:'',interviewDate:'',followUpDate:''})
  const load=()=>{ api<any[]>('/applications').then(setApps); api<any>('/jobs').then(r=>setJobs(r.jobs||[])) }
  useEffect(()=>{load()},[])
  const create=async(e:any)=>{ e.preventDefault(); await api('/applications',{method:'POST', body: JSON.stringify({jobId:Number(form.jobId), status:form.status, notes:form.notes, appliedDate:form.appliedDate||null, interviewDate:form.interviewDate||null, followUpDate:form.followUpDate||null})}); setForm({jobId:'',status:'Interested',notes:'',appliedDate:'',interviewDate:'',followUpDate:''}); load() }
  const update=async(id:number, patch:any)=>{ await api(`/applications/${id}`,{method:'PUT', body: JSON.stringify(patch)}); load() }
  return <div className="space-y-4">
    <h2 className="text-xl font-semibold">Application Tracker</h2>
    <form onSubmit={create} className="bg-white border rounded-lg p-4 grid md:grid-cols-3 gap-3">
      <select className="border rounded px-3 py-2 text-sm" value={form.jobId} onChange={e=>setForm({...form,jobId:e.target.value})} required><option value="">Select job</option>{jobs.map(j=><option key={j.id} value={j.id}>{j.title} - {j.company}</option>)}</select>
      <select className="border rounded px-3 py-2 text-sm" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>{statuses.map(s=><option key={s} value={s}>{s}</option>)}</select>
      <input className="border rounded px-3 py-2 text-sm" placeholder="Notes" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} />
      <label className="text-sm">Applied date<input type="date" className="border rounded px-3 py-2 w-full" value={form.appliedDate} onChange={e=>setForm({...form,appliedDate:e.target.value})} /></label>
      <label className="text-sm">Interview date<input type="date" className="border rounded px-3 py-2 w-full" value={form.interviewDate} onChange={e=>setForm({...form,interviewDate:e.target.value})} /></label>
      <label className="text-sm">Follow-up date<input type="date" className="border rounded px-3 py-2 w-full" value={form.followUpDate} onChange={e=>setForm({...form,followUpDate:e.target.value})} /></label>
      <div className="md:col-span-3"><button className="bg-blue-600 text-white rounded px-4 py-2 text-sm">Add / Update Application</button></div>
    </form>
    <div className="bg-white border rounded-lg overflow-x-auto">
      <table className="w-full text-sm"><thead className="bg-slate-50 border-b"><tr><th className="p-3 text-left">Job</th><th className="p-3 text-left">Company</th><th className="p-3 text-left">Status</th><th className="p-3 text-left">Applied</th><th className="p-3 text-left">Interview</th><th className="p-3 text-left">Follow-up</th><th className="p-3 text-left">Notes</th></tr></thead>
      <tbody>{apps.map(a=>(<tr key={a.id} className="border-b align-top">
        <td className="p-3"><a className="text-blue-700" href={a.job?.url} target="_blank" rel="noreferrer">{a.job?.title}</a><div className="text-xs text-slate-500">{a.job?.sourceName}</div></td>
        <td className="p-3">{a.job?.company}</td>
        <td className="p-3"><select className="border rounded px-2 py-1" value={a.status} onChange={e=>update(a.id,{status:e.target.value})}>{statuses.map(s=><option key={s}>{s}</option>)}</select></td>
        <td className="p-3">{a.appliedDate? new Date(a.appliedDate).toLocaleDateString(): '-'}</td>
        <td className="p-3">{a.interviewDate? new Date(a.interviewDate).toLocaleDateString(): '-'}</td>
        <td className="p-3">{a.followUpDate? new Date(a.followUpDate).toLocaleDateString(): '-'}</td>
        <td className="p-3">{a.notes}</td>
      </tr>))}
      {!apps.length && <tr><td className="p-4 text-slate-500" colSpan={7}>No applications tracked yet.</td></tr>}</tbody></table>
    </div>
  </div>
}

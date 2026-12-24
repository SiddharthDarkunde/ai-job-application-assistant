import { useEffect, useState } from 'react'
import { api, apiForm } from '../lib/api'

export default function ResumeManagement() {
  const [resumes, setResumes] = useState<any[]>([])
  const [file, setFile] = useState<File|null>(null)
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const load = ()=>api<any[]>('/resumes').then(setResumes)
  useEffect(()=>{load()},[])
  const upload = async (e:any) => {
    e.preventDefault(); if(!file) return setMsg('Choose a PDF/DOCX/TXT file.')
    const fd = new FormData(); fd.append('file', file); if(name) fd.append('name', name)
    setMsg('Uploading...'); try { await apiForm('/resumes/upload', fd); setMsg('Uploaded.'); setFile(null); setName(''); load() } catch(err:any){ setMsg('Error: '+err.message) }
  }
  const setDefault = async (id:number)=>{ await api(`/resumes/${id}/default`,{method:'POST'}); load() }
  const del = async (id:number)=>{ if(!confirm('Delete this resume?')) return; await api(`/resumes/${id}`,{method:'DELETE'}); load() }
  return <div className="space-y-4">
    <h2 className="text-xl font-semibold">Resume Management</h2>
    <form onSubmit={upload} className="bg-white border rounded-lg p-4 flex flex-wrap gap-3 items-end">
      <div><label className="block text-sm mb-1">Resume file (PDF/DOCX/TXT)</label><input type="file" accept=".pdf,.docx,.txt" onChange={e=>setFile(e.target.files?.[0]||null)} className="text-sm"/></div>
      <div><label className="block text-sm mb-1">Name (optional)</label><input className="border rounded px-3 py-2 text-sm" value={name} onChange={e=>setName(e.target.value)} placeholder="My Resume v1"/></div>
      <button className="bg-blue-600 text-white rounded px-4 py-2 text-sm">Upload & Parse</button>
      <span className="text-sm text-slate-600">{msg}</span>
    </form>
    <div className="grid gap-4">
      {resumes.map(r=>{ const parsed = JSON.parse(r.parsedJson||'{}'); return <div key={r.id} className="bg-white border rounded-lg p-4">
        <div className="flex justify-between"><div><div className="font-medium">{r.name} {r.isDefault && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded ml-2">Default</span>}</div>
        <div className="text-xs text-slate-500">{r.originalName} • {new Date(r.createdAt).toLocaleString()}</div></div>
        <div className="space-x-2"><button onClick={()=>setDefault(r.id)} className="px-2 py-1 border rounded text-xs">Set default</button><button onClick={()=>del(r.id)} className="px-2 py-1 border rounded text-xs text-red-600">Delete</button></div></div>
        <div className="mt-3 text-sm"><span className="font-medium">Skills detected: </span>{(parsed.skills||[]).join(', ') || 'None detected'}</div>
        <details className="mt-2"><summary className="text-sm cursor-pointer text-blue-700">View extracted text</summary><pre className="whitespace-pre-wrap text-xs mt-2 bg-slate-50 p-3 rounded max-h-60 overflow-auto">{r.textContent?.slice(0,8000)}</pre></details>
      </div>})}
      {!resumes.length && <div className="text-sm text-slate-500">No resumes uploaded yet.</div>}
    </div>
    <p className="text-xs text-slate-500">Resumes are stored locally in the backend uploads folder and are not exposed publicly or committed to git.</p>
  </div>
}

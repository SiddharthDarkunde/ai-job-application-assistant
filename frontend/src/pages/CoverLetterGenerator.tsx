import { useEffect, useState } from 'react'
import { api } from '../lib/api'
export default function CoverLetterGenerator() {
  const [jobs,setJobs]=useState<any[]>([]); const [resumes,setResumes]=useState<any[]>([])
  const [jobId,setJobId]=useState(''); const [resumeId,setResumeId]=useState(''); const [tone,setTone]=useState('formal')
  const [content,setContent]=useState(''); const [msg,setMsg]=useState('')
  useEffect(()=>{ api<any>('/jobs').then(r=>setJobs(r.jobs||[])); api<any[]>('/resumes').then(setResumes) },[])
  const run=async()=>{ setMsg('Generating...'); try{ const r:any=await api('/ai/cover-letter',{method:'POST', body: JSON.stringify({jobId:Number(jobId), resumeId: resumeId?Number(resumeId):undefined, tone, length:'medium'})}); setContent(r.content); setMsg('Generated. Review/edit before use.') }catch(e:any){setMsg('Error: '+e.message)} }
  const copy=async()=>{ await navigator.clipboard.writeText(content); setMsg('Copied to clipboard.') }
  return <div className="space-y-4">
    <h2 className="text-xl font-semibold">Cover Letter Generator</h2>
    <div className="bg-white border rounded-lg p-4 flex flex-wrap gap-3 items-end">
      <select className="border rounded px-3 py-2 text-sm min-w-64" value={jobId} onChange={e=>setJobId(e.target.value)}><option value="">Select job</option>{jobs.map(j=><option key={j.id} value={j.id}>{j.title} - {j.company}</option>)}</select>
      <select className="border rounded px-3 py-2 text-sm min-w-64" value={resumeId} onChange={e=>setResumeId(e.target.value)}><option value="">Default resume</option>{resumes.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select>
      <select className="border rounded px-3 py-2 text-sm" value={tone} onChange={e=>setTone(e.target.value)}><option value="formal">Formal</option><option value="simple">Simple</option></select>
      <button onClick={run} disabled={!jobId} className="bg-blue-600 text-white rounded px-4 py-2 text-sm disabled:opacity-50">Generate</button>
      <button onClick={copy} disabled={!content} className="border rounded px-4 py-2 text-sm disabled:opacity-50">Copy</button>
      <span className="text-sm text-slate-600">{msg}</span>
    </div>
    <div className="bg-white border rounded-lg p-4"><textarea className="w-full border rounded p-3 text-sm min-h-[420px]" value={content} onChange={e=>setContent(e.target.value)} placeholder="Generated cover letter will appear here..." /></div>
  </div>
}

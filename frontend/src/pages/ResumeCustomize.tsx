import { useEffect, useState } from 'react'
import { api } from '../lib/api'

export default function ResumeCustomize() {
  const [jobs,setJobs]=useState<any[]>([]); const [resumes,setResumes]=useState<any[]>([])
  const [jobId,setJobId]=useState(''); const [resumeId,setResumeId]=useState('')
  const [result,setResult]=useState<any>(null); const [msg,setMsg]=useState('')
  useEffect(()=>{ api<any>('/jobs').then(r=>setJobs(r.jobs||[])); api<any[]>('/resumes').then(setResumes) },[])
  const run=async()=>{ setMsg('Generating...'); try{ const r=await api('/ai/customize-resume',{method:'POST', body: JSON.stringify({jobId:Number(jobId), resumeId: resumeId?Number(resumeId):undefined})}); setResult(r); setMsg('Draft generated. Review carefully.') }catch(e:any){setMsg('Error: '+e.message)} }
  return <div className="space-y-4">
    <h2 className="text-xl font-semibold">AI Resume Customization</h2>
    <div className="bg-white border rounded-lg p-4 flex flex-wrap gap-3 items-end">
      <div><label className="block text-sm mb-1">Job</label><select className="border rounded px-3 py-2 text-sm min-w-64" value={jobId} onChange={e=>setJobId(e.target.value)}><option value="">Select job</option>{jobs.map(j=><option key={j.id} value={j.id}>{j.title} - {j.company}</option>)}</select></div>
      <div><label className="block text-sm mb-1">Resume</label><select className="border rounded px-3 py-2 text-sm min-w-64" value={resumeId} onChange={e=>setResumeId(e.target.value)}><option value="">Default resume</option>{resumes.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
      <button onClick={run} disabled={!jobId} className="bg-blue-600 text-white rounded px-4 py-2 text-sm disabled:opacity-50">Generate Draft</button>
      <span className="text-sm text-slate-600">{msg}</span>
    </div>
    {result && <div className="grid lg:grid-cols-2 gap-4">
      <div className="bg-white border rounded-lg p-4"><h3 className="font-medium mb-2">Customized Draft (editable copy/paste)</h3>
        <textarea className="w-full border rounded p-3 text-sm min-h-[400px]" defaultValue={result.customizedText} />
        <p className="text-xs text-amber-700 mt-2">Never adds fake experience. Review and edit before saving/exporting.</p>
      </div>
      <div className="bg-white border rounded-lg p-4 space-y-3 text-sm">
        <div><div className="font-medium">Suggestions</div><ul className="list-disc ml-5">{(result.suggestions||[]).map((s:string,i:number)=><li key={i}>{s}</li>)}</ul></div>
        <div><div className="font-medium">Keywords to consider (only if true)</div><div>{(result.keywordsToAdd||[]).join(', ') || 'None'}</div></div>
        <div><div className="font-medium">Warnings</div><ul className="list-disc ml-5 text-amber-700">{(result.warnings||[]).map((s:string,i:number)=><li key={i}>{s}</li>)}</ul></div>
      </div>
    </div>}
  </div>
}

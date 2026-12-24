import { useEffect, useState } from 'react'
import { api } from '../lib/api'

export default function ApplicationPrep() {
  const [jobs,setJobs]=useState<any[]>([]); const [jobId,setJobId]=useState(''); const [questions,setQuestions]=useState('Why are you interested in this role?\nWhat relevant experience do you have?\nWhat is your notice period?')
  const [answers,setAnswers]=useState<any[]>([]); const [msg,setMsg]=useState('')
  useEffect(()=>{ api<any>('/jobs').then(r=>setJobs(r.jobs||[])) },[])
  const run=async()=>{ setMsg('Generating draft answers...'); try{ const r:any=await api('/ai/application-answers',{method:'POST', body: JSON.stringify({jobId:Number(jobId), questions: questions.split('\n').map(s=>s.trim()).filter(Boolean)})}); setAnswers(r.answers||[]); setMsg(r.disclaimer||'Review before use.') }catch(e:any){setMsg('Error: '+e.message)} }
  const job = jobs.find(j=>String(j.id)===String(jobId))
  return <div className="space-y-4">
    <h2 className="text-xl font-semibold">Application Preparation</h2>
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-900">
      <strong>Safety:</strong> This tool helps you prepare. It does <strong>not</strong> auto-submit applications, does not bypass CAPTCHA/login/anti-bot protections, and never stores LinkedIn passwords/OTPs. You must review and submit manually.
    </div>
    <div className="bg-white border rounded-lg p-4 space-y-3">
      <div className="flex flex-wrap gap-3 items-end">
        <select className="border rounded px-3 py-2 text-sm min-w-72" value={jobId} onChange={e=>setJobId(e.target.value)}><option value="">Select job</option>{jobs.map(j=><option key={j.id} value={j.id}>{j.title} - {j.company}</option>)}</select>
        {job && <a href={job.url} target="_blank" rel="noreferrer" className="px-3 py-2 border rounded text-sm">Open Original Job URL</a>}
        <button onClick={run} disabled={!jobId} className="bg-blue-600 text-white rounded px-4 py-2 text-sm disabled:opacity-50">Generate Draft Answers</button>
      </div>
      <div><label className="block text-sm mb-1">Application questions (one per line)</label><textarea className="w-full border rounded p-3 text-sm min-h-[120px]" value={questions} onChange={e=>setQuestions(e.target.value)} /></div>
      <div className="text-sm text-slate-600">{msg}</div>
    </div>
    {answers.length>0 && <div className="bg-white border rounded-lg p-4 space-y-4">
      <h3 className="font-medium">Draft Answers (editable)</h3>
      {answers.map((a:any,i:number)=>(<div key={i} className="border rounded p-3">
        <div className="text-sm font-medium mb-1">{a.question}</div>
        <textarea className="w-full border rounded p-2 text-sm min-h-[90px]" defaultValue={a.answer} />
        {a.missingInfo?.length>0 && <div className="text-xs text-amber-700 mt-1">Missing info: {a.missingInfo.join(', ')}</div>}
      </div>))}
      <div className="text-xs text-slate-500">Copy answers manually into the application form. Final submission must be done by you.</div>
    </div>}
  </div>
}

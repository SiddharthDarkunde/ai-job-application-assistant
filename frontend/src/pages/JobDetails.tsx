import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api'

export default function JobDetails() {
  const { id } = useParams()
  const [job, setJob] = useState<any>(null)
  const [msg, setMsg] = useState('')
  const [match, setMatch] = useState<any>(null)
  const load = () => api(`/jobs/${id}`).then(setJob).catch(e=>setMsg(e.message))
  useEffect(()=>{ load() }, [id])
  const calcMatch = async () => { setMsg('Calculating...'); try { const r:any = await api(`/jobs/${id}/match`, {method:'POST', body: JSON.stringify({})}); setMatch(r.result); setMsg('Match calculated.'); load() } catch(e:any){ setMsg('Error: '+e.message) } }
  const save = async () => { await api(`/jobs/${id}/save`, {method:'POST', body: JSON.stringify({})}); load() }
  if (!job) return <div>Loading...</div>
  const m = match || (job.matches?.[0] ? {
    overallScore: job.matches[0].overallScore, matchedSkills: JSON.parse(job.matches[0].matchedSkillsJson||'[]'),
    missingSkills: JSON.parse(job.matches[0].missingSkillsJson||'[]'), partialSkills: JSON.parse(job.matches[0].partialSkillsJson||'[]'),
    experienceScore: job.matches[0].experienceScore, explanation: job.matches[0].explanation
  } : null)
  return (
    <div className="space-y-4">
      <div className="bg-white border rounded-lg p-5">
        <div className="flex justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">{job.title}</h2>
            <div className="text-slate-600">{job.company} • {job.location}</div>
            <div className="text-xs text-slate-500 mt-1">Source: {job.sourceName} • Discovered: {new Date(job.dateDiscovered).toLocaleString()}</div>
          </div>
          <div className="space-x-2">
            <button onClick={save} className="px-3 py-2 border rounded text-sm">{job.saved ? 'Saved' : 'Save Job'}</button>
            <a href={job.url} target="_blank" rel="noreferrer" className="px-3 py-2 border rounded text-sm">Open Original</a>
            <button onClick={calcMatch} className="px-3 py-2 bg-blue-600 text-white rounded text-sm">Calculate Match</button>
          </div>
        </div>
        {msg && <div className="text-sm mt-2 text-slate-600">{msg}</div>}
      </div>
      {m && <div className="bg-white border rounded-lg p-5">
        <h3 className="font-semibold mb-2">Match Result</h3>
        <div className="text-3xl font-bold text-green-700">{m.overallScore}%</div>
        <div className="text-sm text-slate-600 mt-1">Experience score: {m.experienceScore}/100</div>
        <p className="text-sm mt-2">{m.explanation}</p>
        <div className="grid md:grid-cols-3 gap-4 mt-4 text-sm">
          <div><div className="font-medium text-green-700 mb-1">Matched skills</div><ul className="list-disc ml-5">{(m.matchedSkills||[]).map((s:string)=><li key={s}>{s}</li>)}</ul></div>
          <div><div className="font-medium text-amber-700 mb-1">Partial matches</div><ul className="list-disc ml-5">{(m.partialSkills||[]).map((s:string)=><li key={s}>{s}</li>)}</ul></div>
          <div><div className="font-medium text-red-700 mb-1">Missing skills</div><ul className="list-disc ml-5">{(m.missingSkills||[]).map((s:string)=><li key={s}>{s}</li>)}</ul></div>
        </div>
        <p className="text-xs text-slate-500 mt-3">AI/heuristic score is informational only and not a guarantee of selection.</p>
      </div>}
      <div className="bg-white border rounded-lg p-5">
        <h3 className="font-semibold mb-2">Job Description</h3>
        <pre className="whitespace-pre-wrap text-sm text-slate-700 font-sans">{job.description || 'No description available.'}</pre>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { api } from '../lib/api'
export default function GeneralSettings() {
  const [pref,setPref]=useState<any>({name:'Default', jobTitles:[], locations:[], skills:[], minMatchScore:60, remoteOnly:false, frequency:'manual', enabled:false})
  const [msg,setMsg]=useState('')
  useEffect(()=>{ api<any>('/settings').then(s=>{ if(s.searchPreference) setPref(s.searchPreference) }) },[])
  const arr=(v:string)=>v.split(',').map(s=>s.trim()).filter(Boolean)
  const save=async(e:any)=>{ e.preventDefault(); await api('/settings/search-preferences',{method:'PUT', body: JSON.stringify(pref)}); setMsg('Saved.') }
  return <div className="space-y-4">
    <h2 className="text-xl font-semibold">General Settings / Daily Job Digest</h2>
    <form onSubmit={save} className="bg-white border rounded-lg p-4 space-y-3">
      <label className="block text-sm">Preferred job titles (comma separated)<input className="border rounded px-3 py-2 w-full mt-1" value={(pref.jobTitles||[]).join(', ')} onChange={e=>setPref({...pref,jobTitles:arr(e.target.value)})}/></label>
      <label className="block text-sm">Preferred locations (comma separated)<input className="border rounded px-3 py-2 w-full mt-1" value={(pref.locations||[]).join(', ')} onChange={e=>setPref({...pref,locations:arr(e.target.value)})}/></label>
      <label className="block text-sm">Skills (comma separated)<input className="border rounded px-3 py-2 w-full mt-1" value={(pref.skills||[]).join(', ')} onChange={e=>setPref({...pref,skills:arr(e.target.value)})}/></label>
      <div className="grid md:grid-cols-3 gap-3">
        <label className="text-sm">Min match score<input type="number" min={0} max={100} className="border rounded px-3 py-2 w-full mt-1" value={pref.minMatchScore} onChange={e=>setPref({...pref,minMatchScore:Number(e.target.value)})}/></label>
        <label className="text-sm">Frequency<select className="border rounded px-3 py-2 w-full mt-1" value={pref.frequency} onChange={e=>setPref({...pref,frequency:e.target.value})}><option value="manual">Manual</option><option value="daily">Daily (in-app digest)</option></select></label>
        <label className="text-sm flex items-center gap-2 mt-6"><input type="checkbox" checked={!!pref.enabled} onChange={e=>setPref({...pref,enabled:e.target.checked})}/> Enable digest preference</label>
      </div>
      <div className="flex gap-3 items-center"><button className="bg-blue-600 text-white rounded px-4 py-2 text-sm">Save</button><span className="text-sm text-slate-600">{msg}</span></div>
    </form>
    <div className="bg-white border rounded-lg p-4 text-sm text-slate-600">
      <p><strong>Note:</strong> Background searches run only when explicitly enabled/configured. Default is manual. Email notifications are not configured by default (optional future integration).</p>
    </div>
  </div>
}

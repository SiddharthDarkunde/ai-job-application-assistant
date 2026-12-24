import { useEffect, useState } from 'react'
import { api } from '../lib/api'
export default function ProfileSettings() {
  const [p,setP]=useState<any>({fullName:'',email:'',phone:'',currentLocation:'',totalExperience:'',expectedSalary:'',noticePeriod:'',workPreference:'Any',skills:[],preferredTitles:[],preferredLocations:[]})
  const [msg,setMsg]=useState('')
  useEffect(()=>{ api('/profile').then(setP) },[])
  const save=async(e:any)=>{ e.preventDefault(); await api('/profile',{method:'PUT', body: JSON.stringify(p)}); setMsg('Saved.') }
  const arr = (v:string)=>v.split(',').map(s=>s.trim()).filter(Boolean)
  return <div className="space-y-4"><h2 className="text-xl font-semibold">Profile Settings</h2>
    <form onSubmit={save} className="bg-white border rounded-lg p-4 grid md:grid-cols-2 gap-4">
      {[
        ['fullName','Full name'],['email','Email'],['phone','Phone'],['currentLocation','Current location'],['totalExperience','Total experience (e.g. 3 years)'],['expectedSalary','Expected salary'],['noticePeriod','Notice period']
      ].map(([k,label])=>(<label key={k} className="text-sm">{label}<input className="border rounded px-3 py-2 w-full mt-1" value={p[k]||''} onChange={e=>setP({...p,[k]:e.target.value})}/></label>))}
      <label className="text-sm">Work preference<select className="border rounded px-3 py-2 w-full mt-1" value={p.workPreference||'Any'} onChange={e=>setP({...p,workPreference:e.target.value})}><option>Any</option><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label>
      <label className="text-sm md:col-span-2">Technical skills (comma separated)<input className="border rounded px-3 py-2 w-full mt-1" value={(p.skills||[]).join(', ')} onChange={e=>setP({...p,skills:arr(e.target.value)})}/></label>
      <label className="text-sm md:col-span-2">Preferred job titles (comma separated)<input className="border rounded px-3 py-2 w-full mt-1" value={(p.preferredTitles||[]).join(', ')} onChange={e=>setP({...p,preferredTitles:arr(e.target.value)})}/></label>
      <label className="text-sm md:col-span-2">Preferred locations (comma separated)<input className="border rounded px-3 py-2 w-full mt-1" value={(p.preferredLocations||[]).join(', ')} onChange={e=>setP({...p,preferredLocations:arr(e.target.value)})}/></label>
      <div className="md:col-span-2 flex gap-3 items-center"><button className="bg-blue-600 text-white rounded px-4 py-2 text-sm">Save Profile</button><span className="text-sm text-slate-600">{msg}</span></div>
    </form>
    <p className="text-xs text-slate-500">Profile is stored locally in SQLite. Do not put secrets here.</p>
  </div>
}

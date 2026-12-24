import { useEffect, useState } from 'react'
import { api } from '../lib/api'
export default function JobSourceSettings() {
  const [settings,setSettings]=useState<any>(null)
  useEffect(()=>{ api('/settings').then(setSettings) },[])
  return <div className="space-y-4">
    <h2 className="text-xl font-semibold">Job Source Settings</h2>
    <div className="bg-white border rounded-lg p-4">
      <p className="text-sm text-slate-600 mb-4">Adapters are modular. API/public sources run only when configured/enabled. LinkedIn/Naukri/Indeed/Glassdoor use manual search links + import (no unauthorized scraping).</p>
      <table className="w-full text-sm"><thead className="bg-slate-50 border-b"><tr><th className="p-2 text-left">Source</th><th className="p-2 text-left">Mode</th><th className="p-2 text-left">Enabled</th><th className="p-2 text-left">Note</th></tr></thead>
      <tbody>{(settings?.sources||[]).map((s:any)=>(<tr key={s.key} className="border-b"><td className="p-2 font-medium">{s.name}</td><td className="p-2">{s.mode}</td><td className="p-2">{s.enabled ? 'Yes' : 'No'}</td><td className="p-2 text-slate-600">{s.note}</td></tr>))}</tbody></table>
    </div>
    <div className="bg-white border rounded-lg p-4 text-sm space-y-2">
      <h3 className="font-medium">Configure via .env</h3>
      <ul className="list-disc ml-5 text-slate-700">
        <li><code>ADZUNA_APP_ID</code> / <code>ADZUNA_APP_KEY</code> / <code>ADZUNA_COUNTRY</code></li>
        <li><code>REMOTIVE_ENABLED=true</code> (public API)</li>
        <li><code>GREENHOUSE_BOARDS</code> (comma-separated board tokens)</li>
        <li><code>LEVER_COMPANIES</code> (comma-separated company tokens)</li>
      </ul>
    </div>
  </div>
}

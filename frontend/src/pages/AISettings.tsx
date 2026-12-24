import { useEffect, useState } from 'react'
import { api } from '../lib/api'
export default function AISettings() {
  const [s,setS]=useState<any>(null)
  useEffect(()=>{ api('/settings').then(setS) },[])
  const ai = s?.ai
  return <div className="space-y-4">
    <h2 className="text-xl font-semibold">AI Configuration</h2>
    <div className="bg-white border rounded-lg p-4 space-y-2 text-sm">
      <div><span className="font-medium">Provider:</span> {ai?.provider}</div>
      <div><span className="font-medium">Base URL:</span> {ai?.baseUrl}</div>
      <div><span className="font-medium">Model:</span> {ai?.model}</div>
      <div><span className="font-medium">Configured:</span> {ai?.configured ? <span className="text-green-700">Yes</span> : <span className="text-amber-700">No (heuristic fallback active)</span>}</div>
    </div>
    <div className="bg-white border rounded-lg p-4 text-sm space-y-2">
      <h3 className="font-medium">How to configure</h3>
      <p>Set these in <code>.env</code> (never commit):</p>
      <pre className="bg-slate-50 p-3 rounded text-xs">AI_PROVIDER=openai-compatible
AI_BASE_URL=https://api.openai.com/v1
AI_API_KEY=your_key_here
AI_MODEL=gpt-4o-mini</pre>
      <p className="text-slate-600">Any OpenAI-compatible API can be used by changing base URL/model/key. AI is optional; the app uses deterministic heuristic matching when not configured.</p>
    </div>
  </div>
}

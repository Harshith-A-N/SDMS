import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import { errorText, money, useLoad } from '../lib.js'
import { Button, Card, ErrorBox } from './ui.jsx'

export default function AvailableSchemes({ applications }) {
  const { data, error } = useLoad('/api/schemes')
  const navigate = useNavigate()
  const [applyError, setApplyError] = useState('')
  const [busy, setBusy] = useState(false)

  const applied = (id) => applications.some((a) => a.schemeId === id && a.status !== 'REJECTED')

  async function apply(s) {
    if (!window.confirm(`Apply for ${s.name}?`)) return
    setApplyError('')
    setBusy(true)
    try {
      const res = await api.post('/api/applications/my-applications', null, { params: { schemeId: s.id } })
      navigate(`/my-applications/${res.data.id}`) // go straight to document upload
    } catch (e) {
      setApplyError(errorText(e))
      setBusy(false)
    }
  }

  return (
    <Card title="Available schemes">
      <ErrorBox text={applyError || error} />
      {data?.length === 0 && <p className="text-sm text-stone-500">No schemes are open right now.</p>}
      <div className="grid grid-cols-3 gap-4">
        {data?.map((s) => (
          <div key={s.id} className="flex flex-col rounded-lg border border-brand-200 bg-brand-50 p-4 transition hover:-translate-y-1 hover:shadow-md">
            <h4 className="font-bold text-brand-900">{s.name}</h4>
            <p className="mt-1 flex-1 text-sm text-stone-600">{s.description}</p>
            <p className="mt-3 font-display text-2xl text-brand-600">{money(s.grantAmount)}</p>
            <p className="mb-3 text-xs text-stone-500">
              Income {money(s.minIncome)} to {money(s.maxIncome)}. Region: {s.region}
            </p>
            <Button disabled={busy || applied(s.id)} onClick={() => apply(s)}>
              {applied(s.id) ? 'Already applied' : 'Apply'}
            </Button>
          </div>
        ))}
      </div>
    </Card>
  )
}
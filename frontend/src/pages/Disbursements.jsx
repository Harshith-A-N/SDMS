import { useState } from 'react'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext.jsx'
import { errorText, money, nice, useLoad } from '../lib.js'
import { Badge, Button, Card, ErrorBox } from '../components/ui.jsx'
import PageHeader from '../components/PageHeader.jsx'

const STATUSES = ['PENDING', 'RELEASED', 'FAILED']

export default function Disbursements() {
  const finance = useAuth().user.role === 'FINANCE_APPROVER'
  const list = useLoad('/api/disbursements')
  const [filter, setFilter] = useState('')
  const [error, setError] = useState('')

  async function act(id, action) {
    const remarks = action === 'retry' ? null : window.prompt('Remarks')
    if (action !== 'retry' && remarks === null) return
    setError('')
    try {
      await api.patch(`/api/disbursements/${id}/${action}`, { remarks })
      list.reload()
    } catch (e) {
      setError(errorText(e))
    }
  }

  const all = list.data || []
  const rows = all.filter((d) => !filter || d.status === filter)

  return (
    <div className="flex flex-1 flex-col gap-4">
      <PageHeader title="Disbursements" text="Staged payment records for approved applications" />
      <ErrorBox text={error || list.error} />

      <div className="grid grid-cols-3 gap-4">
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilter(filter === s ? '' : s)}
            className={`rounded-xl border-2 bg-white p-4 text-left shadow-sm transition hover:-translate-y-1 ${filter === s ? 'border-accent' : 'border-brand-200'}`}>
            <p className="text-sm text-stone-500">{nice(s)}</p>
            <p className="font-display text-3xl text-brand-900">
              {money(all.filter((d) => d.status === s).reduce((sum, d) => sum + Number(d.amount), 0))}
            </p>
          </button>
        ))}
      </div>

      <div className="grid flex-1">
        <Card>
          {!list.data ? <p>Loading...</p> : rows.length === 0 ? <p className="py-10 text-center text-stone-500">No disbursements found.</p> : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-brand-200 text-stone-500">
                <tr><th className="py-2">Application</th><th>Beneficiary</th><th>Scheme</th><th>Stage</th><th>Amount</th><th>Status</th><th>Remarks</th><th /></tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.id} className="border-b border-stone-100 hover:bg-brand-50">
                    <td className="py-3">{d.applicationId}</td>
                    <td>{d.beneficiaryName}</td>
                    <td>{d.schemeName}</td>
                    <td>{d.milestoneNumber}</td>
                    <td>{money(d.amount)}</td>
                    <td><Badge status={d.status} /></td>
                    <td>{d.remarks}</td>
                    <td className="space-x-2 text-right">
                      {finance && d.status === 'PENDING' && <>
                        <Button onClick={() => act(d.id, 'release')}>Release</Button>
                        <Button onClick={() => act(d.id, 'mark-failed')} className="bg-red-700 hover:bg-red-800">Mark failed</Button>
                      </>}
                      {finance && d.status === 'FAILED' && <Button onClick={() => act(d.id, 'retry')}>Retry</Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </div>
  )
}
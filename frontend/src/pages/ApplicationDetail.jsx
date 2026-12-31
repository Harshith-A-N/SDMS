import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext.jsx'
import { errorText, money, nice, useLoad } from '../lib.js'
import { Badge, Button, Card, ErrorBox, STAGE } from '../components/ui.jsx'
import PageHeader from '../components/PageHeader.jsx'

const STEPS = ['SUBMITTED', 'FIELD_VERIFIED', 'DISTRICT_VERIFIED', 'APPROVED', 'DISBURSED']
const TYPES = ['AADHAAR_CARD', 'PAN_CARD', 'LAND_PAPERS', 'INCOME_CERTIFICATE', 'BANK_PASSBOOK', 'OTHER']
const ACTIONS = {
  FIELD_OFFICER: { from: 'SUBMITTED', path: 'field-verify', label: 'Verify (Level 1)' },
  DISTRICT_OFFICER: { from: 'FIELD_VERIFIED', path: 'district-verify', label: 'Verify (Level 2)' },
  FINANCE_APPROVER: { from: 'DISTRICT_VERIFIED', path: 'approve', label: 'Approve (Level 3)' },
}
const NEXT = {
  SUBMITTED: 'Waiting for Level 1 verification by the Field Officer.',
  FIELD_VERIFIED: 'Waiting for Level 2 verification by the District Officer.',
  DISTRICT_VERIFIED: 'Waiting for Level 3 approval by the Finance Approver.',
  APPROVED: 'Approved. Payments are released in stages by the Finance Approver.',
  DISBURSED: 'All stages have been released.',
  REJECTED: 'This application was rejected.',
}

export default function ApplicationDetail() {
  const { id } = useParams()
  const { role } = useAuth().user
  const mine = role === 'BENEFICIARY'

  // beneficiaries cannot open /applications/{id}, so they pick it from their own list
  const app = useLoad(mine ? '/api/applications/my-applications' : `/api/applications/${id}`)
  const docs = useLoad(`/api/documents/${mine ? 'my-documents' : 'application'}/${id}`)
  const pay = useLoad(mine ? '/api/disbursements/my-disbursements' : `/api/disbursements/application/${id}`)

  const [notes, setNotes] = useState('')
  const [type, setType] = useState(TYPES[0])
  const [file, setFile] = useState(null)
  const [checks, setChecks] = useState({})
  const [summary, setSummary] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const a = mine ? app.data?.find((x) => x.id === Number(id)) : app.data
  if (app.error) return <ErrorBox text={app.error} />
  if (!app.data) return <p>Loading...</p>
  if (!a) return <p>Application not found.</p>

  async function run(task) {
    setError('')
    setBusy(true)
    try { await task() } catch (e) { setError(errorText(e)) }
    setBusy(false)
  }

  function decide(path, body, label) {
    if (!window.confirm(`${label} application ${a.id}? This cannot be undone.`)) return
    run(async () => {
      await api.patch(`/api/applications/${id}/${path}`, body)
      setNotes('')
      app.reload()
      pay.reload()
    })
  }

  function upload(e) {
    e.preventDefault()
    const form = e.target
    const data = new FormData()
    data.append('file', file)
    run(async () => {
      await api.post('/api/documents', data, { params: { applicationId: id, documentType: type } })
      form.reset()
      setFile(null)
      docs.reload()
    })
  }

  const download = (d) => run(async () => {
    const res = await api.get(`/api/documents/${d.id}/download`, { responseType: 'blob' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(res.data)
    link.download = d.originalFileName
    link.click()
    URL.revokeObjectURL(link.href)
  })

  const remove = (d) => {
    if (!window.confirm(`Delete ${d.originalFileName}?`)) return
    run(async () => {
      await api.delete(`/api/documents/${d.id}`)
      docs.reload()
    })
  }

  const check = (docId) => run(async () => {
    const res = await api.get(`/api/ai/verification/${docId}`)
    setChecks((c) => ({ ...c, [docId]: res.data }))
  })

  const summarise = () => run(async () => {
    setSummary((await api.get(`/api/ai/case-summary/${id}`)).data.summary)
  })

  const action = ACTIONS[role]
  const myTurn = action?.from === a.status
  const eligible = a.eligibilityScore === 100
  const reached = STEPS.indexOf(a.status)
  const payments = (pay.data || []).filter((p) => p.applicationId === a.id)
  const notesList = [
    ['Level 1 (Field Officer)', a.fieldOfficerNotes],
    ['Level 2 (District Officer)', a.districtOfficerNotes],
    ['Level 3 (Finance)', a.financeApproverNotes],
  ]

  return (
    <div className="flex flex-1 flex-col gap-4">
      <PageHeader title={`Application ${a.id}`} text={myTurn ? 'Your action is needed on this application.' : NEXT[a.status]} />
      <ErrorBox text={error || docs.error || pay.error} />

      <Card>
        {a.status === 'REJECTED' ? (
          <p className="text-red-700">
            Rejected{!mine && a.rejectedBy && ` by ${a.rejectedBy}`}: {a.rejectionReason}
          </p>
        ) : (
          <div className="grid grid-cols-5 gap-2 text-xs font-medium">
            {STEPS.map((s, i) => (
              <div key={s}>
                <div className={`mb-2 h-2 rounded ${i <= reached ? 'bg-accent' : 'bg-stone-200'}`} />
                {STAGE[s]}
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="grid flex-1 grid-cols-3 gap-4">
        <div className="col-span-2 flex flex-col gap-4">
          <Card title="Documents">
            {docs.data?.length === 0 && <p className="text-sm">No documents uploaded yet.</p>}
            {docs.data?.map((d) => (
              <div key={d.id} className="border-b border-stone-100 py-3 text-sm">
                <div className="flex items-center gap-4">
                  <span className="flex-1">{nice(d.documentType)}: {d.originalFileName}</span>
                  <button onClick={() => download(d)} className="font-bold text-brand-600">Download</button>
                  {!mine && <button onClick={() => check(d.id)} className="font-bold text-brand-600">AI check</button>}
                  {(mine || role === 'FIELD_OFFICER') && (
                    <button onClick={() => remove(d)} disabled={busy} className="font-bold text-red-700">Delete</button>
                  )}
                </div>
                {checks[d.id] && (
                  <p className="mt-2 rounded-md bg-brand-50 p-3">
                    Name: {checks[d.id].nameMatch ? 'match' : 'mismatch'}
                    {checks[d.id].incomeMatch !== null && `. Income: ${checks[d.id].incomeMatch ? 'match' : 'mismatch'}`}. {checks[d.id].reason}
                  </p>
                )}
              </div>
            ))}
            {(mine || role === 'FIELD_OFFICER') && (
              <form onSubmit={upload} className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-md border border-stone-300 p-2">
                  {TYPES.map((t) => <option key={t} value={t}>{nice(t)}</option>)}
                </select>
                <input type="file" required accept="image/*,.pdf" onChange={(e) => setFile(e.target.files[0])} />
                <Button disabled={busy}>{busy ? 'Please wait...' : 'Upload'}</Button>
              </form>
            )}
          </Card>

          {!mine && (
            <Card title="AI case summary">
              {summary && <p className="mb-3 whitespace-pre-wrap text-sm">{summary}</p>}
              <Button onClick={summarise} disabled={busy}>{busy ? 'Please wait...' : 'Generate summary'}</Button>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-4">
          {myTurn && (
            <Card title="Your decision">
              {!eligible && <p className="mb-3 text-sm text-red-700">Not eligible for this scheme. It can only be rejected.</p>}
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows="4"
                placeholder="Notes, or the reason for rejection (required)"
                className="w-full rounded-md border border-stone-300 p-3 text-sm" />
              <div className="mt-3 flex flex-wrap gap-3">
                <Button disabled={busy || !eligible || !notes.trim()} onClick={() => decide(action.path, { notes }, action.label)}>
                  {action.label}
                </Button>
                <Button disabled={busy || !notes.trim()} onClick={() => decide('reject', { rejectionReason: notes }, 'Reject')}
                  className="bg-red-700 hover:bg-red-800">Reject</Button>
              </div>
            </Card>
          )}

          <Card title="Details">
            <dl className="space-y-2 text-sm">
              {[['Applicant', a.beneficiaryName], ['Scheme', a.schemeName], ['Applied on', a.applicationDate], ['Eligibility', eligible ? 'Eligible' : 'Not eligible']].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="text-stone-500">{k}</dt><dd className="font-bold">{v}</dd></div>
              ))}
            </dl>
            {!mine && notesList.map(([label, text]) => text && (
              <p key={label} className="mt-3 rounded-md bg-brand-50 p-3 text-sm"><b>{label}:</b> {text}</p>
            ))}
          </Card>

          {payments.length > 0 && (
            <Card title="Disbursements">
              {payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between border-b border-stone-100 py-2 text-sm">
                  <span>Stage {p.milestoneNumber}</span><span>{money(p.amount)}</span><Badge status={p.status} />
                </div>
              ))}
              {role === 'FINANCE_APPROVER' && (
                <Link to="/disbursements" className="mt-3 inline-block text-sm font-bold text-brand-600">Release payments →</Link>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
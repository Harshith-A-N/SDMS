import { useState } from 'react'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext.jsx'
import { errorText, money, useLoad } from '../lib.js'
import { Button, Card, ErrorBox } from '../components/ui.jsx'
import PageHeader from '../components/PageHeader.jsx'

const FIELDS = [
  ['fullName', 'Full name', { required: true }],
  ['aadhaarNumber', 'Aadhaar number', { required: true, pattern: '\\d{12}', maxLength: 12 }],
  ['dateOfBirth', 'Date of birth', { type: 'date', required: true }],
  ['gender', 'Gender', {}],
  ['phoneNumber', 'Phone number', { required: true, pattern: '[6-9]\\d{9}', maxLength: 10 }],
  ['email', 'Email', { type: 'email' }],
  ['address', 'Address', {}],
  ['region', 'Region', { required: true }],
  ['annualIncome', 'Annual income (₹)', { type: 'number', required: true, min: 0 }],
  ['bankAccountNumber', 'Account number', { required: true, pattern: '\\d{9,18}' }],
  ['ifscCode', 'IFSC code', { required: true, pattern: '[A-Z]{4}0[A-Z0-9]{6}', maxLength: 11 }],
]
const input = 'mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm'

export default function Beneficiaries() {
  const canEdit = useAuth().user.role === 'FIELD_OFFICER'
  const list = useLoad('/api/beneficiaries')
  const schemes = useLoad('/api/schemes')
  const [editing, setEditing] = useState(null) // null = form closed
  const [applying, setApplying] = useState(null)
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function run(task, done) {
    setError('')
    setMessage('')
    try {
      await task()
      setMessage(done)
      setEditing(null)
      setApplying(null)
      list.reload()
    } catch (e) {
      setError(errorText(e))
    }
  }

  function save(e) {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.target))
    run(() => editing.id ? api.put(`/api/beneficiaries/${editing.id}`, body) : api.post('/api/beneficiaries', body), 'Beneficiary saved')
  }

  function apply(e) {
    e.preventDefault()
    const schemeId = Number(new FormData(e.target).get('schemeId'))
    run(() => api.post('/api/applications', { beneficiaryId: applying.id, schemeId }), 'Application created')
  }

  const rows = (list.data || []).filter((b) => `${b.fullName} ${b.region}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="flex flex-1 flex-col gap-4">
      <PageHeader title="Beneficiaries" text={`${list.data?.length ?? '-'} active records`}>
        {canEdit && <Button onClick={() => setEditing({})} className="bg-accent hover:bg-amber-600">+ Add beneficiary</Button>}
      </PageHeader>
      <ErrorBox text={error || list.error} />
      {message && <p className="rounded-md bg-green-50 p-3 text-sm text-green-800">{message}</p>}

      {editing && (
        <Card popup title={editing.id ? 'Edit beneficiary' : 'New beneficiary'}>
          <form key={editing.id || 'new'} onSubmit={save} className="grid grid-cols-3 gap-4">
            {FIELDS.map(([name, label, props]) => (
              <label key={name} className="text-sm font-medium">
                {label}{props.required && <span className="text-red-600"> *</span>}
                <input {...props} name={name} defaultValue={editing[name] ?? ''} className={input} />
              </label>
            ))}
            <div className="col-span-3 flex gap-3">
              <Button>Save</Button>
              <button type="button" onClick={() => setEditing(null)} className="text-sm">Cancel</button>
            </div>
          </form>
        </Card>
      )}

      {applying && (
        <Card popup title={`New application for ${applying.fullName}`}>
          <form onSubmit={apply} className="flex items-center gap-3">
            <select name="schemeId" required className="rounded-md border border-stone-300 p-2 text-sm">
              <option value="">Select a scheme</option>
              {schemes.data?.map((s) => <option key={s.id} value={s.id}>{s.name} ({money(s.grantAmount)})</option>)}
            </select>
            <Button>Create application</Button>
            <button type="button" onClick={() => setApplying(null)} className="text-sm">Cancel</button>
          </form>
        </Card>
      )}

      <div className="grid flex-1">
        <Card>
          <input placeholder="Search by name or region" value={search} onChange={(e) => setSearch(e.target.value)} className={`${input} mb-3`} />
          {!list.data ? <p>Loading...</p> : rows.length === 0 ? <p className="py-10 text-center text-stone-500">No beneficiaries found.</p> : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-brand-200 text-stone-500">
                <tr><th className="py-2">Name</th><th>Phone</th><th>Region</th><th>Annual income</th><th /></tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.id} className="border-b border-stone-100 hover:bg-brand-50">
                    <td className="py-3">{b.fullName}</td>
                    <td>{b.phoneNumber}</td>
                    <td>{b.region}</td>
                    <td>{b.annualIncome != null && money(b.annualIncome)}</td>
                    <td>
                      {canEdit && (
                        <div className="flex justify-end gap-2 text-xs font-bold">
                          <button onClick={() => setApplying(b)} className="rounded-full bg-brand-600 px-3 py-1.5 text-white hover:bg-brand-700">+ Application</button>
                          <button onClick={() => setEditing(b)} className="rounded-full border border-brand-600 px-3 py-1.5 text-brand-600 hover:bg-brand-200">Edit</button>
                          <button onClick={() => window.confirm(`Deactivate ${b.fullName}?`) && run(() => api.patch(`/api/beneficiaries/${b.id}/deactivate`), 'Beneficiary deactivated')}
                            className="rounded-full border border-red-300 px-3 py-1.5 text-red-700 hover:bg-red-50">Deactivate</button>
                        </div>
                      )}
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
import { useState } from 'react'
import api from '../api/client'
import { errorText, money, nice, useLoad } from '../lib.js'
import { Button, Card, ErrorBox } from '../components/ui.jsx'
import PageHeader from '../components/PageHeader.jsx'

const input = 'mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm'

function Table({ heads, children }) {
  return (
    <table className="w-full text-left text-sm">
      <thead className="border-b border-brand-200 text-stone-500">
        <tr>{heads.map((h, i) => <th key={i} className="py-2">{h}</th>)}</tr>
      </thead>
      <tbody className="[&_td]:border-b [&_td]:border-stone-100 [&_td]:py-3">{children}</tbody>
    </table>
  )
}

function FormCard({ title, fields, initial, onSave, onCancel }) {
  return (
    <Card popup title={title}>
      <form className="grid grid-cols-3 gap-4" onSubmit={(e) => { e.preventDefault(); onSave(Object.fromEntries(new FormData(e.target))) }}>
        {fields.map(([name, label, props = {}, options]) => (
          <label key={name} className="text-sm font-medium">
            {label}{props.required && <span className="text-red-600"> *</span>}
            {options ? (
              <select name={name} className={input} {...props}>
                {options.map((o) => <option key={o} value={o}>{nice(o)}</option>)}
              </select>
            ) : <input name={name} defaultValue={initial[name] ?? ''} className={input} {...props} />}
          </label>
        ))}
        <div className="col-span-3 flex gap-3">
          <Button>Save</Button>
          <button type="button" onClick={onCancel} className="text-sm">Cancel</button>
        </div>
      </form>
    </Card>
  )
}

const amount = { type: 'number', min: 0, required: true }
const SCHEME_FIELDS = [
  ['name', 'Name', { required: true }],
  ['description', 'Description'],
  ['region', 'Region', { required: true }],
  ['minIncome', 'Minimum income', amount],
  ['maxIncome', 'Maximum income', amount],
  ['grantAmount', 'Grant amount', amount],
  ['totalBudget', 'Total budget', amount],
]

export function Schemes() {
  const list = useLoad('/api/schemes')
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')

  async function run(task) {
    setError('')
    try { await task(); setEditing(null); list.reload() } catch (e) { setError(errorText(e)) }
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <PageHeader title="Schemes" text="Active subsidy schemes">
        <Button onClick={() => setEditing({})}>+ Create scheme</Button>
      </PageHeader>
      <ErrorBox text={error || list.error} />
      {editing && (
        <FormCard key={editing.id || 'new'} title={editing.id ? 'Edit scheme' : 'New scheme'} fields={SCHEME_FIELDS} initial={editing}
          onCancel={() => setEditing(null)}
          onSave={(body) => run(() => editing.id ? api.put(`/api/schemes/${editing.id}`, body) : api.post('/api/schemes', body))} />
      )}
      <div className="grid flex-1 grid-cols-3 content-start gap-4">
        {list.data?.map((s) => (
          <Card key={s.id} title={s.name}>
            <p className="text-sm text-stone-600">{s.description}</p>
            <p className="mt-3 font-display text-2xl text-brand-600">{money(s.grantAmount)}</p>
            <p className="text-sm">Income: {money(s.minIncome)} to {money(s.maxIncome)}</p>
            <p className="text-sm">Region: {s.region}. Budget: {s.totalBudget != null ? money(s.totalBudget) : 'not set'}</p>
            <div className="mt-4 flex gap-2">
              <Button onClick={() => setEditing(s)}>Edit</Button>
              <Button className="bg-red-700 hover:bg-red-800" onClick={() => window.confirm(`Deactivate ${s.name}?`) && run(() => api.patch(`/api/schemes/${s.id}/deactivate`))}>Deactivate</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

const USER_FIELDS = [
  ['fullName', 'Full name', { required: true }],
  ['username', 'Username', { required: true }],
  ['password', 'Password', { type: 'password', required: true, minLength: 6 }],
  ['role', 'Role', { required: true }, ['FIELD_OFFICER', 'DISTRICT_OFFICER', 'FINANCE_APPROVER', 'ADMIN']],
]

export function Users() {
  const list = useLoad('/api/users')
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')

  async function run(task) {
    setError('')
    try { await task(); setAdding(false); list.reload() } catch (e) { setError(errorText(e)) }
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <PageHeader title="Users" text="Staff and beneficiary accounts">
        <Button onClick={() => setAdding(true)}>+ Add staff user</Button>
      </PageHeader>
      <ErrorBox text={error || list.error} />
      {adding && <FormCard title="New staff user" fields={USER_FIELDS} initial={{}} onCancel={() => setAdding(false)}
        onSave={(body) => run(() => api.post('/api/users', body))} />}
      <div className="grid flex-1">
        <Card>
          <Table heads={['Name', 'Username', 'Role', 'State', '']}>
            {list.data?.map((u) => {
              const active = u.active ?? u.isActive
              return (
                <tr key={u.id}>
                  <td>{u.fullName}</td><td>{u.username}</td><td>{nice(u.role)}</td>
                  <td>{active ? 'Active' : 'Inactive'}</td>
                  <td className="text-right">
                    {u.role !== 'ADMIN' && (
                      <Button onClick={() => run(() => api.patch(`/api/users/${u.id}/${active ? 'deactivate' : 'activate'}`))}>
                        {active ? 'Deactivate' : 'Activate'}
                      </Button>
                    )}
                  </td>
                </tr>
              )
            })}
          </Table>
        </Card>
      </div>
    </div>
  )
}

export function AuditLogs() {
  const list = useLoad('/api/audit-logs')
  const rows = [...(list.data || [])].sort((a, b) => b.id - a.id)

  return (
    <div className="flex flex-1 flex-col gap-4">
      <PageHeader title="Audit logs" text="Who did what, and when" />
      <ErrorBox text={list.error} />
      <div className="grid flex-1">
        <Card>
          <Table heads={['Time', 'User', 'Role', 'Action', 'Record']}>
            {rows.map((l) => (
              <tr key={l.id}>
                <td>{new Date(l.timestamp).toLocaleString('en-IN')}</td>
                <td>{l.performedByUsername}</td><td>{nice(l.role)}</td><td>{nice(l.action)}</td>
                <td>{l.entityType} {l.entityId}</td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
    </div>
  )
}
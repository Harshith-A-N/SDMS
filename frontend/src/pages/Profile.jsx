import { useState } from 'react'
import api from '../api/client'
import { errorText, money, useLoad } from '../lib.js'
import { Button, Card, ErrorBox } from '../components/ui.jsx'

const FIELDS = [
  ['phoneNumber', 'Phone number', { required: true, pattern: '[6-9]\\d{9}', title: '10-digit mobile number' }],
  ['email', 'Email', { type: 'email' }],
  ['address', 'Address', {}],
  ['bankAccountNumber', 'Account number', { required: true, pattern: '\\d{9,18}', title: '9 to 18 digits' }],
  ['ifscCode', 'IFSC code', { required: true, pattern: '[A-Z]{4}0[A-Z0-9]{6}', title: 'Like SBIN0001234' }],
]

export default function Profile() {
  const { data, error } = useLoad('/api/beneficiaries/me')
  const [edits, setEdits] = useState({})
  const [message, setMessage] = useState('')
  const [saveError, setSaveError] = useState('')

  if (error) return <ErrorBox text={error} />
  if (!data) return <p>Loading...</p>
  const value = (name) => edits[name] ?? data[name] ?? ''

  async function save(e) {
    e.preventDefault()
    setMessage('')
    setSaveError('')
    try {
      await api.patch('/api/beneficiaries/me', Object.fromEntries(FIELDS.map(([n]) => [n, value(n)])))
      setMessage('Profile saved')
    } catch (err) {
      setSaveError(errorText(err))
    }
  }

  return (
    <div className="grid grid-cols-3 items-start gap-4 [&>h2]:col-span-3 [&>section:last-of-type]:col-span-2">
      <h2 className="font-display text-3xl text-brand-900">My profile</h2>
      <Card>
        <p className="text-sm">{data.fullName}, {data.region}. Annual income: {money(data.annualIncome)}</p>
      </Card>
      <Card title="Contact and bank details">
        <form onSubmit={save} className="space-y-4">
          {FIELDS.map(([name, label, props]) => (
            <label key={name} className="block text-sm font-medium">
              {label}{props.required && <span className="text-red-600"> *</span>}
              <input {...props} value={value(name)} onChange={(e) => setEdits({ ...edits, [name]: e.target.value })}
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2" />
            </label>
          ))}
          <ErrorBox text={saveError} />
          {message && <p className="text-sm text-green-700">{message}</p>}
          <Button>Save changes</Button>
        </form>
      </Card>
    </div>
  )
}
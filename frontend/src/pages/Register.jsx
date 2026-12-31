import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'

const SECTIONS = [
  {
    title: 'Account',
    fields: [
      { name: 'username', label: 'Username', required: true },
      { name: 'password', label: 'Password', type: 'password', required: true, minLength: 6 },
      { name: 'confirmPassword', label: 'Confirm password', type: 'password', required: true },
    ],
  },
  {
    title: 'Personal details',
    fields: [
      { name: 'fullName', label: 'Full name', required: true },
      { name: 'aadhaarNumber', label: 'Aadhaar number', required: true, pattern: '\\d{12}', maxLength: 12, title: 'Enter exactly 12 digits' },
      { name: 'dateOfBirth', label: 'Date of birth', type: 'date', required: true },
      { name: 'gender', label: 'Gender', options: ['Male', 'Female', 'Other'] },
      { name: 'phoneNumber', label: 'Phone number', type: 'tel' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'address', label: 'Address' },
      { name: 'region', label: 'Region', required: true },
      { name: 'annualIncome', label: 'Annual income (₹)', type: 'number', required: true, min: 0 },
    ],
  },
  {
    title: 'Bank details',
    fields: [
      { name: 'bankAccountNumber', label: 'Account number', required: true, pattern: '\\d{9,18}', title: '9 to 18 digits' },
      { name: 'ifscCode', label: 'IFSC code', required: true, pattern: '[A-Z]{4}0[A-Z0-9]{6}', maxLength: 11, title: 'Capital letters, like SBIN0001234' },
    ],
  },
]

// start every field as an empty string
const EMPTY = Object.fromEntries(
  SECTIONS.flatMap((s) => s.fields).map((f) => [f.name, ''])
)

const inputClass =
  'mt-1 w-full rounded-md border border-stone-300 bg-white px-4 py-3 text-stone-800 focus:outline-none focus:ring-2 focus:ring-accent'

export default function Register() {
  const { user, register } = useAuth()
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    // confirmPassword is only for this screen, so we don't send it
    const { confirmPassword, ...body } = form
    if (body.password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setBusy(true)
    try {
      await register(body)
    } catch (err) {
      setError(
        err.response
          ? err.response.data?.message || 'Registration failed. Please check your details.'
          : 'Cannot reach the server'
      )
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-brand-50 font-sans text-stone-800">
      <header className="flex items-center justify-between border-b-2 border-accent bg-white px-16 py-5 text-brand-900">
        <Link to="/login" className="font-display text-2xl tracking-wide">SDMS</Link>
        <Link to="/login" className="text-sm font-medium hover:text-accent">Log in</Link>
      </header>

      <form onSubmit={handleSubmit} className="mx-auto my-12 max-w-4xl space-y-10 rounded-xl border-t-4 border-accent bg-white p-10 shadow-xl">
        <div>
          <h1 className="font-display text-3xl text-brand-900">Create your account</h1>
          <p className="mt-2 text-sm text-stone-500">
            Fields marked <span className="text-red-600">*</span> are required.
          </p>
        </div>

        <p className="rounded-md border border-accent bg-brand-50 p-3 text-sm">
          This is a demonstration system. Please do not enter real Aadhaar or bank details.
        </p>
        {SECTIONS.map((section) => (
          <fieldset key={section.title}>
            <legend className="w-full border-b border-brand-200 pb-2 font-display text-xl text-brand-900">
              {section.title}
            </legend>
            <div className="mt-5 grid grid-cols-2 gap-5">
              {section.fields.map(({ label, options, ...field }) => (
                <label key={field.name} className="block text-sm font-medium">
                  <span>{label}{field.required && <span className="text-red-600"> *</span>}</span>
                  {options ? (
                    <select {...field} className={inputClass} value={form[field.name]} onChange={handleChange}>
                      <option value="">Select</option>
                      {options.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input {...field} className={inputClass} value={form[field.name]} onChange={handleChange} />
                  )}
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <button disabled={busy}
          className="w-full rounded-md bg-brand-600 py-3 font-bold text-white hover:bg-brand-700 disabled:opacity-50">
          {busy ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </div>
  )
}
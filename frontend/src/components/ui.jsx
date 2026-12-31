import { createPortal } from 'react-dom'
import { nice } from '../lib.js'

export const STAGE = {
  SUBMITTED: 'Submitted',
  FIELD_VERIFIED: 'Level 1 verified (Field Officer)',
  DISTRICT_VERIFIED: 'Level 2 verified (District Officer)',
  APPROVED: 'Level 3 approved (Finance)',
  DISBURSED: 'Fully disbursed',
  REJECTED: 'Rejected',
}

export function Card({ title, popup, children }) {
  const card = (
    <section className={`rounded-xl border border-brand-200 bg-white p-6 ${popup ? 'm-auto w-full max-w-4xl animate-rise shadow-2xl' : 'shadow-sm'}`}>
      {title && <h3 className="mb-4 font-display text-lg text-brand-900">{title}</h3>}
      {children}
    </section>
  )
  // a portal draws the popup on top of the whole page
  return popup
    ? createPortal(<div className="fixed inset-0 z-40 flex overflow-y-auto bg-brand-900/60 p-8">{card}</div>, document.body)
    : card
}

export function Button({ className = '', ...props }) {
  return <button {...props} className={`rounded-md bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50 ${className}`} />
}

export function Badge({ status }) {
  const color = ['REJECTED', 'FAILED'].includes(status) ? 'bg-red-100 text-red-700'
    : ['APPROVED', 'DISBURSED', 'RELEASED'].includes(status) ? 'bg-green-100 text-green-800'
    : 'bg-brand-200 text-brand-900'
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${color}`}>{STAGE[status] || nice(status)}</span>
}

export function ErrorBox({ text }) {
  return text ? createPortal(
    <p role="alert" className="fixed right-6 bottom-6 z-50 max-w-md animate-rise rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-700 shadow-xl">{text}</p>,
    document.body,
  ) : null
}
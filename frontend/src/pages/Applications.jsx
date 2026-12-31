import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { useLoad } from '../lib.js'
import { Badge, Button, Card, ErrorBox } from '../components/ui.jsx'
import PageHeader from '../components/PageHeader.jsx'
import AvailableSchemes from '../components/AvailableSchemes.jsx'

const ROLES = {
  FIELD_OFFICER: ['SUBMITTED', 'Level 1: verify new applications'],
  DISTRICT_OFFICER: ['FIELD_VERIFIED', 'Level 2: verify applications cleared by Field Officers'],
  FINANCE_APPROVER: ['DISTRICT_VERIFIED', 'Level 3: approve applications, then release payments under Disbursements'],
  BENEFICIARY: [null, 'Track the progress of your applications'],
}

export default function Applications() {
  const { role } = useAuth().user
  const mine = role === 'BENEFICIARY'
  const [queue, text] = ROLES[role]
  const [showAll, setShowAll] = useState(false)
  const { data, error } = useLoad(mine ? '/api/applications/my-applications' : '/api/applications')

  const waiting = (data || []).filter((a) => a.status === queue)
  const rows = mine || showAll ? data || [] : waiting
  const base = mine ? '/my-applications' : '/applications'

  return (
    <div className="flex flex-1 flex-col gap-4">
      <PageHeader title={mine ? 'My applications' : 'Applications'} text={text}>
        {!mine && <Button onClick={() => setShowAll(!showAll)}>{showAll ? `Show my queue (${waiting.length})` : 'Show all applications'}</Button>}
      </PageHeader>
      <ErrorBox text={error} />
      <div className="grid">
        <Card title={mine ? `${rows.length} applications` : showAll ? 'All applications' : `Waiting for you: ${waiting.length}`}>
          {!data ? <p>Loading...</p> : rows.length === 0 ? (
            <p className="py-16 text-center text-stone-500">{mine ? 'No applications yet. Choose a scheme below to apply.' : 'Nothing to show here.'}</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-brand-200 text-stone-500">
                <tr><th className="py-2">No.</th><th>Applicant</th><th>Scheme</th><th>Date</th><th>Stage</th><th /></tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id} className="border-b border-stone-100 hover:bg-brand-50">
                    <td className="py-3">{a.id}</td><td>{a.beneficiaryName}</td><td>{a.schemeName}</td><td>{a.applicationDate}</td>
                    <td><Badge status={a.status} /></td>
                    <td><Link to={`${base}/${a.id}`} className="font-bold text-brand-600">Open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
      {mine && data && <AvailableSchemes applications={data} />}
    </div>
  )
}
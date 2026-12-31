const OFFICERS = ['FIELD_OFFICER', 'DISTRICT_OFFICER', 'FINANCE_APPROVER']
const STAFF = ['ADMIN', ...OFFICERS]

export const PAGES = [
  { path: '/my-applications', label: 'My Applications', roles: ['BENEFICIARY'] },
  { path: '/profile', label: 'My Profile', roles: ['BENEFICIARY'] },
  { path: '/dashboard', label: 'Dashboard', roles: STAFF },
  { path: '/applications', label: 'Applications', roles: OFFICERS },
  { path: '/beneficiaries', label: 'Beneficiaries', roles: OFFICERS },
  { path: '/disbursements', label: 'Disbursements', roles: OFFICERS },
  { path: '/schemes', label: 'Schemes', roles: ['ADMIN'] },
  { path: '/users', label: 'Users', roles: ['ADMIN'] },
  { path: '/audit-logs', label: 'Audit Logs', roles: ['ADMIN'] },
]
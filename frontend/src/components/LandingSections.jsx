const SERVICES = [
  {
    title: 'Registration',
    text: 'Quick and simple beneficiary onboarding.',
    icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M22 11h-6',
  },
  {
    title: 'Verification',
    text: 'Reliable, multi-level review of applications.',
    icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10M9 12l2 2 4-4',
  },
  {
    title: 'Tracking',
    text: 'Clear status from application to payout.',
    icon: 'M3 3v18h18M7 15l4-4 3 3 5-6',
  },
]

const FAQS = [
  ['Who can register?', 'Anyone who wants to apply for a subsidy can create a beneficiary account.'],
  ['How do I apply?', 'Log in and choose a scheme, or ask a field officer to apply for you.'],
  ['Which documents can I upload?', 'Identity, land, income and bank documents.'],
  ['Does SDMS transfer money?', 'No. It records approvals and payment status.'],
]

const FOOTER_LINKS = [
  { title: 'Platform', links: [['Services', '#services'], ['About', '#about']] },
  { title: 'Support', links: [['Common questions', '#faq']] },
  { title: 'Account', links: [['Log in', '#top']] },
]

export default function LandingSections() {
  return (
    <>
      <section id="about" className="scroll-mt-24 bg-white px-16 py-20 text-center">
        <h2 className="font-display text-3xl text-brand-900">About SDMS</h2>
        <p className="mx-auto mt-4 max-w-2xl text-stone-600">
          SDMS brings beneficiaries and officers onto one platform, so every subsidy
          application stays organised, visible and accountable.
        </p>

        <div id="services" className="mx-auto mt-12 grid max-w-5xl scroll-mt-24 grid-cols-3 gap-8">
          {SERVICES.map((s) => (
            <div key={s.title} className="rounded-xl border border-brand-200 bg-brand-50 p-8">
              <span className="inline-block rounded-lg bg-brand-200 p-3 text-brand-700">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
                  strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
                  <path d={s.icon} />
                </svg>
              </span>
              <h3 className="mt-4 font-bold text-brand-900">{s.title}</h3>
              <p className="mt-2 text-sm text-stone-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 px-16 py-20">
        <h2 className="text-center font-display text-3xl text-brand-900">Common questions</h2>
        <div className="mx-auto mt-8 max-w-3xl space-y-3">
          {FAQS.map(([question, answer]) => (
            <details key={question} className="rounded-lg border border-brand-200 bg-white p-4">
              <summary className="cursor-pointer font-bold text-brand-900">{question}</summary>
              <p className="mt-2 text-stone-600">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="bg-brand-900 px-16 pt-14 pb-6 text-brand-200">
        <div className="grid grid-cols-5 gap-12">
          <div className="col-span-2">
            <h3 className="font-display text-xl text-white">Subsidy Disbursement Management System</h3>
            <p className="mt-3 max-w-sm text-sm">
              Transparent and accountable management of subsidy applications.
            </p>
          </div>

          {FOOTER_LINKS.map((group) => (
            <div key={group.title}>
              <h4 className="font-bold text-white">{group.title}</h4>
              <ul className="mt-3 space-y-2 text-sm">
                {group.links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} className="hover:text-accent">{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-12 border-t border-white/15 pt-6 text-sm">
          © {new Date().getFullYear()} SDMS. All rights reserved.
        </p>
      </footer>
    </>
  )
}
export default function PageHeader({ title, text, children }) {
  return (
    <div className="relative flex items-center justify-between overflow-hidden rounded-xl bg-linear-to-r from-brand-900 to-brand-600 p-6 text-white">
      <div className="absolute -top-10 right-72 h-36 w-36 animate-pulse rounded-full bg-accent/30" />
      <div className="relative">
        <h2 className="font-display text-3xl">{title}</h2>
        <p className="mt-1 text-brand-200">{text}</p>
      </div>
      <div className="relative [&_button]:bg-white! [&_button]:text-brand-900! [&_button]:px-6 [&_button]:py-3 [&_button]:shadow-lg [&_button]:ring-4 [&_button]:ring-accent">
        {children}
      </div>
    </div>
  )
}
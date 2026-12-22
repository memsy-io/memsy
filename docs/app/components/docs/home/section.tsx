export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-24 lg:mt-32">
      <h2 className="text-[clamp(1.75rem,2.6vw,2.25rem)] leading-tight font-medium tracking-[-0.03em]">{title}</h2>
      {children}
    </section>
  )
}

export function Facts({ children }: { children: React.ReactNode }) {
  return <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
}

export function Fact({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-medium">{title}</h3>
      <div className="mt-2 text-[0.9375rem] [&_p]:leading-relaxed">{children}</div>
    </div>
  )
}

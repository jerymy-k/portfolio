import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

type SectionProps = {
  id: string
  index: string
  eyebrow: string
  title: string
  intro?: string
  tone?: 'plain' | 'soft'
  aside?: ReactNode
  children: ReactNode
}

/** A page section: a numbered eyebrow, a large title, then the content. */
export function Section({ id, index, eyebrow, title, intro, tone = 'plain', aside, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`relative ${tone === 'soft' ? 'bg-soft' : 'bg-bg'}`}
    >
      <div className="mx-auto max-w-[1320px] px-5 py-24 md:px-10 md:py-32">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="label flex items-center gap-3 text-faint">
              <span className="text-accent">{index}</span>
              <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
              {eyebrow}
            </p>
            <h2 id={`${id}-title`} className="heading mt-5 text-[clamp(2.4rem,5.6vw,4.6rem)] text-balance">
              {title}
            </h2>
          </div>
          {(intro || aside) && (
            <div className="lg:col-span-4">
              {intro && <p className="text-lg text-muted">{intro}</p>}
              {aside}
            </div>
          )}
        </Reveal>
        <div className="mt-14 md:mt-20">{children}</div>
      </div>
    </section>
  )
}

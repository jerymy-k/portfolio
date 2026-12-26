import { ArrowUpRight, Briefcase, GraduationCap } from 'lucide-react'
import { useLanguage } from '../i18n/useLanguage'
import { Reveal } from './Reveal'
import { Section } from './Section'

export function Experience() {
  const { t, lang } = useLanguage()
  const e = t.experience

  const timeline = [
    {
      icon: <Briefcase className="size-4" aria-hidden="true" />,
      period: e.period,
      title: e.role,
      place: e.company,
      body: (
        <>
          <p className="mt-3 text-muted">{e.summary}</p>
          <ul className="mt-4 space-y-2 text-[0.95rem]">
            {e.items.map((item) => (
              <li key={item} className="relative pl-5">
                <span className="absolute left-0 top-[0.7em] h-px w-2.5 bg-accent" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 font-mono text-[0.8rem] text-muted">{e.stack.join(' · ')}</p>
          <a
            href="#case-wijha"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent underline-offset-4 hover:underline"
          >
            Wijha.ma · {lang === 'fr' ? 'étude de cas et commits' : 'case study and commits'}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </>
      ),
      current: false,
    },
    ...e.education.map((step, index) => ({
      icon: <GraduationCap className="size-4" aria-hidden="true" />,
      period: step.period,
      title: step.title,
      place: null,
      body: <p className="mt-2 text-muted">{step.detail}</p>,
      current: index === 0,
    })),
  ]

  return (
    <Section id="experience" index="03" eyebrow={e.eyebrow} title={e.title}>
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <p className="subheading text-2xl leading-snug md:text-[1.75rem]">{e.lead}</p>
          <p className="mt-5 text-lg leading-relaxed text-muted">{e.body}</p>
          <dl className="mt-9 divide-y divide-line border-y border-line">
            {e.facts.map((fact) => (
              <div key={fact.label} className="grid grid-cols-[8.5rem_1fr] gap-4 py-3.5 text-[0.95rem]">
                <dt className="label pt-0.5 text-faint">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <div className="lg:col-span-7">
          <h3 className="label text-faint">{e.timelineTitle}</h3>
          <ol className="relative mt-6">
            <span className="absolute bottom-3 left-[0.95rem] top-3 w-px bg-line" aria-hidden="true" />
            {timeline.map((item, index) => (
              <Reveal as="li" key={item.title} delay={index * 90} className="relative grid grid-cols-[2rem_1fr] gap-5 pb-12 last:pb-0">
                <span
                  className={`relative z-10 grid size-8 place-items-center rounded-full border ${
                    index === 0 ? 'border-accent bg-accent text-on-accent' : 'border-line bg-bg text-muted'
                  }`}
                >
                  {item.icon}
                </span>
                <div className={index === 0 ? 'panel p-5 sm:p-6' : 'pt-1'}>
                  <p className="font-mono text-xs text-faint">{item.period}</p>
                  <p className="subheading mt-1.5 text-xl md:text-2xl">{item.title}</p>
                  {item.place && <p className="font-medium text-accent">{item.place}</p>}
                  {item.body}
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  )
}

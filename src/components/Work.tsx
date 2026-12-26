import { ArrowUpRight, ChevronDown, Info, Lock } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import type { ReactNode } from 'react'
import { links } from '../data/content'
import type { CaseId, CaseStudy, SmallProject } from '../data/content'
import { useLanguage } from '../i18n/useLanguage'
import { GitHubIcon } from './BrandIcons'
import { Reveal } from './Reveal'
import { Section } from './Section'
import { ChatPreview } from './visuals/ChatPreview'
import { DiagnosticVisual } from './visuals/DiagnosticVisual'
import { EduHubVisual } from './visuals/EduHubVisual'
import { EtaVisual } from './visuals/EtaVisual'
import { MeteoVisual } from './visuals/MeteoVisual'
import { WijhaVisual } from './visuals/WijhaVisual'

const VISUALS: Record<CaseId, () => ReactNode> = {
  ecommerce: () => <ChatPreview wide />,
  diagnostic: () => <DiagnosticVisual />,
  wijha: () => <WijhaVisual />,
  meteorisk: () => <MeteoVisual />,
  deliveryeta: () => <EtaVisual wide />,
  eduhub: () => <EduHubVisual />,
}

function LinkButton({ href, children, primary = false }: { href: string; children: ReactNode; primary?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`group inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 ${
        primary ? 'bg-ink text-bg' : 'border border-line-strong hover:border-ink'
      }`}
    >
      {children}
    </a>
  )
}

type Variant = 'feature' | 'split' | 'wide'
const VARIANT: Record<CaseId, Variant> = {
  ecommerce: 'feature',
  diagnostic: 'split',
  wijha: 'split',
  meteorisk: 'split',
  deliveryeta: 'wide',
  eduhub: 'split',
}

function Narrative({ study, columns = false }: { study: CaseStudy; columns?: boolean }) {
  const { t } = useLanguage()
  return (
    <dl className={columns ? 'grid gap-8 md:grid-cols-2 md:gap-12' : 'space-y-6'}>
      <div>
        <dt className="label text-faint">{t.work.problem}</dt>
        <dd className="mt-2 text-[1.05rem] leading-relaxed">{study.problem}</dd>
      </div>
      <div>
        <dt className="label text-faint">{t.work.solution}</dt>
        <dd className="mt-2 text-[1.05rem] leading-relaxed text-muted">{study.solution}</dd>
      </div>
    </dl>
  )
}

function Metrics({ study, band = false }: { study: CaseStudy; band?: boolean }) {
  return (
    <dl
      className={
        band
          ? 'grid divide-line border-y border-line sm:grid-cols-3 sm:divide-x'
          : 'grid grid-cols-2 gap-x-6 gap-y-6 border-y border-line py-6 sm:grid-cols-3'
      }
    >
      {study.metrics.map((metric) => (
        <div
          key={metric.label}
          className={`flex flex-col-reverse justify-end gap-1 ${band ? 'border-b border-line py-6 last:border-b-0 sm:border-b-0 sm:px-8 sm:first:pl-0' : ''}`}
        >
          <dt className="text-sm leading-snug text-muted">{metric.label}</dt>
          <dd className={`heading tabular-nums ${band ? 'text-[clamp(3rem,6vw,5rem)]' : 'text-[2.6rem]'}`}>{metric.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** The stack as a plain mono line: lighter than a row of pills. */
function Stack({ study }: { study: CaseStudy }) {
  const { t } = useLanguage()
  return (
    <p className="font-mono text-[0.8rem] leading-relaxed text-muted">
      <span className="text-faint">{t.work.stack} / </span>
      {study.stack.map((item, index) => (
        <span key={item}>
          {index > 0 && <span className="text-faint" aria-hidden="true">{' · '}</span>}
          {item}
        </span>
      ))}
    </p>
  )
}

function Actions({ study, open, onToggle, detailsId }: { study: CaseStudy; open: boolean; onToggle: () => void; detailsId: string }) {
  const { t } = useLanguage()
  const w = t.work
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {study.repo ? (
        <LinkButton href={study.repo} primary>
          <GitHubIcon className="size-4" />
          {w.code}
          <span className="sr-only"> — {study.name}</span>
        </LinkButton>
      ) : (
        <span className="inline-flex items-center gap-2 text-sm text-muted">
          <Lock className="size-4" aria-hidden="true" />
          {w.privateCode}
        </span>
      )}
      {study.demo && (
        <LinkButton href={study.demo}>
          <ArrowUpRight className="size-4" aria-hidden="true" />
          {w.demo}
        </LinkButton>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={onToggle}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-muted transition-colors hover:text-ink"
      >
        {open ? w.hideDetails : w.details}
        <ChevronDown className={`size-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
    </div>
  )
}

function Details({ study, open, id, columns = false }: { study: CaseStudy; open: boolean; id: string; columns?: boolean }) {
  return (
    <div id={id} className="expand" data-open={open} inert={!open}>
      <div>
        <ul className={`mt-6 text-[0.95rem] text-muted ${columns ? 'grid gap-x-12 gap-y-3 md:grid-cols-2' : 'space-y-3'}`}>
          {study.details.map((detail, index) => (
            <li key={detail} className="grid grid-cols-[2rem_1fr] border-t border-line pt-3">
              <span className="font-mono text-xs text-accent">{String(index + 1).padStart(2, '0')}</span>
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Note({ study }: { study: CaseStudy }) {
  if (!study.note) return null
  return (
    <p className="flex gap-2.5 text-sm text-muted">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {study.note}
    </p>
  )
}

function Header({ study, index, large = false }: { study: CaseStudy; index: number; large?: boolean }) {
  return (
    <Reveal className="relative">
      <p className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-faint">
        <span className="text-accent">{String(index + 1).padStart(2, '0')} / 06</span>
        <span className="h-px w-6 bg-line-strong" aria-hidden="true" />
        <span>{study.kind}</span>
        <span aria-hidden="true">·</span>
        <span>{study.period}</span>
      </p>
      <h3
        id={`${study.id}-name`}
        className={`heading mt-4 ${large ? 'text-[clamp(2.8rem,7.4vw,6.6rem)]' : 'text-[clamp(2.2rem,3.7vw,3.5rem)] break-words'}`}
      >
        {study.name}
      </h3>
      <p className={`subheading mt-3 max-w-[40rem] text-muted ${large ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl'}`}>
        {study.tagline}
      </p>
    </Reveal>
  )
}

function Case({ study, index }: { study: CaseStudy; index: number }) {
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  const variant = VARIANT[study.id]
  const reverse = index % 2 === 0
  const toggle = () => setOpen((value) => !value)
  const visual = VISUALS[study.id]()

  return (
    <article
      id={`case-${study.id}`}
      aria-labelledby={`${study.id}-name`}
      className={`scroll-mt-28 py-16 md:py-24 ${index === 0 ? 'pt-6 md:pt-10' : 'border-t border-line'}`}
    >
      {variant === 'feature' && (
        <>
          <Header study={study} index={index} large />
          <Reveal className="mt-12" delay={60}>
            <Metrics study={study} band />
          </Reveal>
          <Reveal className="mt-12" delay={100}>
            <Narrative study={study} columns />
          </Reveal>
          <Reveal className="mt-12" delay={140}>
            {visual}
          </Reveal>
          <Reveal className="mt-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between" delay={160}>
            <Stack study={study} />
            <Actions study={study} open={open} onToggle={toggle} detailsId={detailsId} />
          </Reveal>
          <Details study={study} open={open} id={detailsId} columns />
        </>
      )}

      {variant === 'split' && (
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className={`lg:col-span-5 ${reverse ? '' : 'lg:order-2'}`}>
            <Header study={study} index={index} />
            <Reveal className="mt-10" delay={80}>
              <Narrative study={study} />
              <div className="mt-8">
                <Metrics study={study} />
              </div>
              <div className="mt-6 space-y-5">
                <Stack study={study} />
                <Note study={study} />
                <Actions study={study} open={open} onToggle={toggle} detailsId={detailsId} />
              </div>
              <Details study={study} open={open} id={detailsId} />
            </Reveal>
          </div>
          <Reveal className={`min-w-0 lg:col-span-7 lg:pt-24 ${reverse ? '' : 'lg:order-1'}`} delay={160}>
            {visual}
          </Reveal>
        </div>
      )}

      {variant === 'wide' && (
        <>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Header study={study} index={index} />
            </div>
            <Reveal className="lg:col-span-5" delay={60}>
              <Metrics study={study} />
            </Reveal>
          </div>
          <Reveal className="mt-10" delay={100}>
            {visual}
          </Reveal>
          <Reveal className="mt-10" delay={140}>
            <Narrative study={study} columns />
          </Reveal>
          <Reveal className="mt-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between" delay={160}>
            <Stack study={study} />
            <Actions study={study} open={open} onToggle={toggle} detailsId={detailsId} />
          </Reveal>
          <Details study={study} open={open} id={detailsId} columns />
        </>
      )}
    </article>
  )
}

/** A sticky chapter index for the six case studies. */
function CaseIndex({ cases }: { cases: CaseStudy[] }) {
  const { t } = useLanguage()
  const [active, setActive] = useState<string>(cases[0].id)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id.replace('case-', ''))
        })
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )
    cases.forEach((study) => {
      const node = document.getElementById(`case-${study.id}`)
      if (node) observer.observe(node)
    })
    return () => observer.disconnect()
  }, [cases])

  return (
    <nav aria-label={t.work.eyebrow} className="sticky top-16 z-30 -mx-5 border-b border-line bg-bg/85 px-5 backdrop-blur-xl md:-mx-10 md:px-10">
      <ol className="flex gap-1 overflow-x-auto py-2.5 [scrollbar-width:none]">
        {cases.map((study, index) => {
          const current = active === study.id
          return (
            <li key={study.id} className="shrink-0">
              <a
                href={`#case-${study.id}`}
                aria-current={current ? 'true' : undefined}
                className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm transition-colors duration-300 ${
                  current ? 'bg-soft text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                <span className={`font-mono text-[0.7rem] ${current ? 'text-accent' : 'text-faint'}`}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                {study.name}
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function More({ projects }: { projects: SmallProject[] }) {
  const { t } = useLanguage()
  const w = t.work
  return (
    <div className="border-t border-line pt-16 md:pt-24">
      <Reveal>
        <h3 className="heading text-[clamp(2rem,3.6vw,3rem)]">{w.moreTitle}</h3>
      </Reveal>
      <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, index) => (
          <Reveal as="li" key={project.id} delay={(index % 3) * 70} className="bg-bg">
            <a
              href={project.demo ?? project.repo}
              target="_blank"
              rel="noreferrer"
              className="group flex h-full flex-col p-6 transition-colors duration-300 hover:bg-soft"
            >
              <span className="flex items-start justify-between gap-3">
                <span>
                  <span className="label text-faint">{w.kinds[project.kind]}</span>
                  <span className="subheading mt-2 block text-2xl">{project.name}</span>
                </span>
                <ArrowUpRight
                  className="size-5 text-faint transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-1 block font-medium">{project.tagline}</span>
              <span className="mt-3 block text-[0.95rem] text-muted">{project.description}</span>
              <span className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-5 font-mono text-xs text-faint">
                {project.stack.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </span>
              <span className="sr-only">{project.demo ? w.demo : w.code}</span>
            </a>
          </Reveal>
        ))}
        <Reveal as="li" delay={70} className="bg-bg lg:col-span-2">
          <a
            href={links.github}
            target="_blank"
            rel="noreferrer"
            className="group flex h-full min-h-40 items-end justify-between gap-4 p-6 transition-colors duration-300 hover:bg-soft"
          >
            <span>
              <span className="label text-faint">GitHub</span>
              <span className="subheading mt-2 block text-2xl">{w.allRepos}</span>
            </span>
            <span className="grid size-12 place-items-center rounded-full border border-line-strong transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent">
              <ArrowUpRight className="size-5" aria-hidden="true" />
            </span>
          </a>
        </Reveal>
      </ul>
    </div>
  )
}

export function Work() {
  const { t } = useLanguage()
  const w = t.work

  return (
    <Section id="work" index="01" eyebrow={w.eyebrow} title={w.title} intro={w.intro}>
      <div className="relative">
        <CaseIndex cases={w.cases} />
        {w.cases.map((study, index) => (
          <Case key={study.id} study={study} index={index} />
        ))}
      </div>
      <More projects={w.more} />
    </Section>
  )
}

import { ArrowUpRight, CloudRain, Cpu, Trophy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { repos } from '../data/projectData'
import { useLanguage } from '../i18n/useLanguage'
import { LoraLab } from './lab/LoraLab'
import { PromoLab } from './lab/PromoLab'
import { RiskLab } from './lab/RiskLab'
import { onOpenLab } from './lab/labEvents'
import type { LabTab } from './lab/labEvents'
import { Reveal } from './Reveal'
import { Section } from './Section'

const TABS: LabTab[] = ['risk', 'lora', 'promo']
const ICONS: Record<LabTab, ReactNode> = {
  risk: <CloudRain className="size-4" aria-hidden="true" />,
  lora: <Cpu className="size-4" aria-hidden="true" />,
  promo: <Trophy className="size-4" aria-hidden="true" />,
}
const SOURCE: Record<LabTab, string> = {
  risk: `${repos.meteorisk}/blob/main/transformation/feature_engineering.py`,
  lora: `${repos.ecommerce}/blob/main/notebooks/03_lora_finetuning.ipynb`,
  promo: repos.diagnostic,
}

export function Lab() {
  const { t } = useLanguage()
  const l = t.lab
  const [tab, setTab] = useState<LabTab>('risk')
  const tabRefs = useRef<Record<LabTab, HTMLButtonElement | null>>({ risk: null, lora: null, promo: null })

  useEffect(() => onOpenLab(setTab), [])

  const how: Record<LabTab, { title: string; caption: string; steps: string[] }> = {
    risk: { title: t.risk.title, caption: t.risk.caption, steps: t.risk.how },
    lora: { title: t.lora.title, caption: t.lora.caption, steps: t.lora.how },
    promo: { title: t.promo.title, caption: t.promo.caption, steps: t.promo.how },
  }
  const current = how[tab]

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = TABS.indexOf(tab)
    let next: LabTab | null = null
    if (event.key === 'ArrowRight') next = TABS[(index + 1) % TABS.length]
    if (event.key === 'ArrowLeft') next = TABS[(index - 1 + TABS.length) % TABS.length]
    if (event.key === 'Home') next = TABS[0]
    if (event.key === 'End') next = TABS[TABS.length - 1]
    if (next) {
      event.preventDefault()
      setTab(next)
      tabRefs.current[next]?.focus()
    }
  }

  return (
    <Section id="lab" index="02" eyebrow={l.eyebrow} title={l.title} intro={l.intro} tone="soft">
      <Reveal>
        <div className="panel overflow-hidden">
          <div role="tablist" aria-label={l.tabsLabel} className="flex overflow-x-auto border-b border-line">
            {TABS.map((key) => {
              const active = key === tab
              return (
                <button
                  key={key}
                  ref={(node) => {
                    tabRefs.current[key] = node
                  }}
                  role="tab"
                  type="button"
                  id={`lab-tab-${key}`}
                  aria-selected={active}
                  aria-controls={`lab-panel-${key}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setTab(key)}
                  onKeyDown={onKeyDown}
                  className={`relative flex shrink-0 items-center gap-2.5 px-5 py-4 text-sm font-semibold transition-colors duration-300 sm:px-7 ${
                    active ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  <span className={`grid size-7 place-items-center rounded-lg ${active ? 'bg-accent text-on-accent' : 'bg-soft'}`}>
                    {ICONS[key]}
                  </span>
                  {l.tabs[key]}
                  <span
                    className={`absolute inset-x-4 -bottom-px h-0.5 rounded-full bg-accent transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-0'}`}
                    aria-hidden="true"
                  />
                </button>
              )
            })}
          </div>

          <div
            role="tabpanel"
            id={`lab-panel-${tab}`}
            aria-labelledby={`lab-tab-${tab}`}
            tabIndex={0}
            className="p-5 focus-visible:outline-offset-[-4px] sm:p-8 lg:p-10"
          >
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="subheading text-2xl md:text-3xl">{current.title}</h3>
                <p className="mt-1.5 max-w-[42rem] text-muted">{current.caption}</p>
              </div>
              <a
                href={SOURCE[tab]}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-accent"
              >
                {l.source}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>

            <div key={tab} className="fade-up">
              {tab === 'risk' && <RiskLab />}
              {tab === 'lora' && <LoraLab />}
              {tab === 'promo' && <PromoLab />}
            </div>

            <div className="mt-10 border-t border-line pt-6">
              <p className="label text-faint">{l.howTitle}</p>
              <ol className="mt-4 grid gap-5 md:grid-cols-3">
                {current.steps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-[0.95rem] text-muted">
                    <span className="font-mono text-xs text-accent">0{index + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}

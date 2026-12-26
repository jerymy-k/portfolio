import { Boxes, BrainCircuit, Database, LayoutTemplate, Server, Sparkles, Workflow } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useLanguage } from '../i18n/useLanguage'
import { Reveal } from './Reveal'
import { Section } from './Section'

const ICONS: Record<string, ReactNode> = {
  ai: <BrainCircuit className="size-5" aria-hidden="true" />,
  llm: <Sparkles className="size-5" aria-hidden="true" />,
  front: <LayoutTemplate className="size-5" aria-hidden="true" />,
  back: <Server className="size-5" aria-hidden="true" />,
  mlops: <Workflow className="size-5" aria-hidden="true" />,
  data: <Database className="size-5" aria-hidden="true" />,
}

export function Skills() {
  const { t } = useLanguage()
  const s = t.skills
  // One selected tool per group: its projects show in the group's footer.
  const [selected, setSelected] = useState<Record<string, string | undefined>>({})

  return (
    <Section id="skills" index="04" eyebrow={s.eyebrow} title={s.title} intro={s.intro} tone="soft">
      <ol className="border-b border-line">
        {s.groups.map((group, groupIndex) => {
          const pick = group.items.find((item) => item.name === (selected[group.id] ?? group.items[0].name))
          const choose = (name: string) => setSelected((current) => ({ ...current, [group.id]: name }))
          return (
            <Reveal
              as="li"
              key={group.id}
              delay={groupIndex * 60}
              className="group/row grid gap-5 border-t border-line py-7 transition-colors duration-300 lg:grid-cols-[17rem_minmax(0,1fr)_17rem] lg:gap-10"
            >
              <div className="flex items-start gap-4">
                <span className="font-mono text-xs text-faint transition-colors group-hover/row:text-accent">
                  {String(groupIndex + 1).padStart(2, '0')}
                </span>
                <div>
                  <span className="text-accent" aria-hidden="true">
                    {ICONS[group.id]}
                  </span>
                  <h3 className="subheading mt-2 text-xl">{group.name}</h3>
                </div>
              </div>

              <ul className="flex flex-wrap content-start gap-x-1 gap-y-1">
                {group.items.map((item) => {
                  const active = pick?.name === item.name
                  return (
                    <li key={item.name}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onMouseEnter={() => choose(item.name)}
                        onFocus={() => choose(item.name)}
                        onClick={() => choose(item.name)}
                        className={`rounded-md px-2.5 py-1 text-[1.05rem] transition-colors duration-200 ${
                          active ? 'bg-accent-soft text-ink' : 'text-muted hover:text-ink'
                        }`}
                      >
                        {item.name}
                      </button>
                    </li>
                  )
                })}
              </ul>

              <p className="flex items-start gap-2 text-sm lg:border-l lg:border-line lg:pl-6" aria-live="polite">
                <Boxes className="mt-0.5 size-4 shrink-0 text-faint" aria-hidden="true" />
                {pick && (
                  <span>
                    <span className="label block text-faint">
                      {s.usedIn} · {pick.name}
                    </span>
                    <span className="mt-1 block text-ink">{pick.used.join(' · ')}</span>
                  </span>
                )}
              </p>
            </Reveal>
          )
        })}
      </ol>

      <Reveal className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <span className="label text-faint">{s.methodsLabel}</span>
        {s.methods.map((method) => (
          <span key={method} className="text-muted">
            {method}
          </span>
        ))}
      </Reveal>
    </Section>
  )
}

import { ArrowUpRight, Crown, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { champions } from '../../data/projectData'
import { useLanguage } from '../../i18n/useLanguage'
import { Slider } from '../visuals/ui'

type Verdict = { promoted: boolean; reason: 'better' | 'notBetter' | 'forced' }

/** The rule in save_models_and_artifacts: strictly better on test, or forced. */
function decide(challenger: number, champion: number, force: boolean): Verdict {
  if (force) return { promoted: true, reason: 'forced' }
  return challenger > champion ? { promoted: true, reason: 'better' } : { promoted: false, reason: 'notBetter' }
}

function Card({
  title,
  metric,
  value,
  champion,
  verdict,
}: {
  title: string
  metric: string
  value: number
  champion: number
  verdict: Verdict
}) {
  const { t, lang } = useLanguage()
  const p = t.promo
  const decimal = (number: number) => number.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { minimumFractionDigits: 3 })
  const reason = { better: p.reasonBetter, notBetter: p.reasonNotBetter, forced: p.reasonForced }[verdict.reason]

  return (
    <div
      className={`rounded-xl border p-4 transition-colors duration-300 ${verdict.promoted ? 'border-accent bg-accent-soft' : 'border-line'}`}
    >
      <p className="flex items-center justify-between gap-3">
        <span className="font-semibold">{title}</span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            verdict.promoted ? 'bg-accent text-on-accent' : 'bg-soft text-muted'
          }`}
        >
          {verdict.promoted ? <ArrowUpRight className="size-3.5" aria-hidden="true" /> : <ShieldCheck className="size-3.5" aria-hidden="true" />}
          {verdict.promoted ? p.promoted : p.kept}
        </span>
      </p>
      <p className="mt-1 text-xs text-faint">{metric}</p>
      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
        <div>
          <p className="label text-faint">{p.challenger}</p>
          <p className="heading mt-1 text-3xl tabular-nums">{decimal(value)}</p>
        </div>
        <p className="font-mono text-lg text-faint" aria-hidden="true">
          {value > champion ? '>' : value === champion ? '=' : '<'}
        </p>
        <div>
          <p className="label inline-flex items-center gap-1 text-faint">
            <Crown className="size-3" aria-hidden="true" />
            {p.champion}
          </p>
          <p className="heading mt-1 text-3xl tabular-nums text-muted">{decimal(champion)}</p>
        </div>
      </div>
      <p className="mt-3 text-center text-sm text-muted">{reason}</p>
    </div>
  )
}

export function PromoLab() {
  const { t } = useLanguage()
  const p = t.promo
  // Start from the real run of 30 October: neither model was promoted.
  const [f1, setF1] = useState(956)
  const [map, setMap] = useState(732)
  const [force, setForce] = useState(false)

  const classifier = decide(f1 / 1000, champions.f1Macro, force)
  const detector = decide(map / 1000, champions.map5095, force)

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
      <div>
        <p className="text-sm font-medium">{p.challenger}</p>
        <div className="mt-4 space-y-6">
          <Slider label={p.f1} min={900} max={990} value={f1} format={(value) => (value / 1000).toFixed(3)} onChange={setF1} />
          <Slider label={p.map} min={680} max={790} value={map} format={(value) => (value / 1000).toFixed(3)} onChange={setMap} />
        </div>

        <label className="mt-8 flex cursor-pointer items-start gap-3 rounded-xl border border-line p-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent">
          <input type="checkbox" className="peer sr-only" checked={force} onChange={(event) => setForce(event.target.checked)} />
          <span
            className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors ${force ? 'bg-accent' : 'bg-line-strong'}`}
            aria-hidden="true"
          >
            <span className={`absolute top-0.5 size-4 rounded-full bg-raised shadow transition-[left] duration-300 ${force ? 'left-[1.1rem]' : 'left-0.5'}`} />
          </span>
          <span>
            <span className="block font-mono text-sm">{p.force}</span>
            <span className="block text-sm text-muted">{p.forceNote}</span>
          </span>
        </label>

        <p className="mt-6 text-sm text-faint">{p.realRun}</p>
      </div>

      <div className="space-y-4 rounded-2xl border border-line bg-bg p-5 sm:p-7" aria-live="polite">
        <Card title={p.classifier} metric={p.f1} value={f1 / 1000} champion={champions.f1Macro} verdict={classifier} />
        <Card title={p.detector} metric={p.map} value={map / 1000} champion={champions.map5095} verdict={detector} />
      </div>
    </div>
  )
}

import { Check } from 'lucide-react'
import { useState } from 'react'
import { qwen } from '../../data/projectData'
import { useLanguage } from '../../i18n/useLanguage'
import { ATTENTION, MLP, MODULE_SHAPE, loraParams, moduleParams } from '../../lib/lora'
import type { LoraModule } from '../../lib/lora'
import { Segmented, Slider } from '../visuals/ui'

const RANKS = [4, 8, 16, 32, 64]
const LABEL: Record<LoraModule, string> = {
  q: 'q_proj',
  k: 'k_proj',
  v: 'v_proj',
  o: 'o_proj',
  gate: 'gate_proj',
  up: 'up_proj',
  down: 'down_proj',
}

/** One targeted matrix drawn to scale: W is frozen, A and B are trained. */
function MatrixSketch({ module, rank }: { module: LoraModule; rank: number }) {
  const [input, output] = MODULE_SHAPE[module]
  const scale = 0.032
  const h = input * scale
  const w = output * scale
  const r = Math.max(2, rank * 0.9)
  return (
    <svg viewBox={`0 0 ${w + r + 70} ${Math.max(h, 40) + 18}`} className="h-24 w-auto max-w-full" aria-hidden="true">
      <rect x="0" y="9" width={w} height={h} rx="2" fill="var(--line)" />
      <text x={w / 2} y={9 + h / 2 + 4} textAnchor="middle" fontSize="11" fill="var(--ink-soft)" fontFamily="var(--font-mono)">
        W
      </text>
      <text x={w + 10} y={9 + h / 2 + 4} fontSize="12" fill="var(--ink-soft)">
        +
      </text>
      <rect x={w + 24} y="9" width={r} height={h} rx="1.5" fill="var(--accent)" style={{ transition: 'width .4s ease' }} />
      <rect x={w + 30 + r} y="9" width={Math.min(w, 36)} height={r} rx="1.5" fill="var(--accent)" opacity="0.7" style={{ transition: 'height .4s ease' }} />
    </svg>
  )
}

export function LoraLab() {
  const { t, lang } = useLanguage()
  const l = t.lora
  const [rankIndex, setRankIndex] = useState(2)
  const [modules, setModules] = useState<LoraModule[]>(['q', 'k', 'v', 'o'])
  const [precision, setPrecision] = useState<'lora' | 'qlora'>('lora')
  const rank = RANKS[rankIndex]
  const result = loraParams(rank, modules)
  const locale = lang === 'fr' ? 'fr-FR' : 'en-GB'
  const integer = (value: number) => value.toLocaleString(locale)
  const decimal = (value: number, digits = 2) => value.toLocaleString(locale, { maximumFractionDigits: digits, minimumFractionDigits: digits })
  const isMeasured = rank === 16 && modules.length === 4 && ATTENTION.every((module) => modules.includes(module))
  const focus = modules[0] ?? 'q'

  const toggle = (module: LoraModule) =>
    setModules((current) => (current.includes(module) ? current.filter((item) => item !== module) : [...current, module]))

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
      <div>
        <Slider
          label={l.rank}
          min={0}
          max={RANKS.length - 1}
          value={rankIndex}
          format={(index) => `r = ${RANKS[index]}`}
          onChange={setRankIndex}
        />
        <div className="mt-1 flex justify-between font-mono text-[0.7rem] text-faint" aria-hidden="true">
          {RANKS.map((value) => (
            <span key={value}>{value}</span>
          ))}
        </div>

        <fieldset className="mt-7">
          <legend className="text-sm font-medium">{l.modules}</legend>
          {[
            { title: l.attention, list: ATTENTION },
            { title: l.mlp, list: MLP },
          ].map((group) => (
            <div key={group.title} className="mt-3">
              <p className="label text-faint">{group.title}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {group.list.map((module) => {
                  const on = modules.includes(module)
                  const [input, output] = MODULE_SHAPE[module]
                  return (
                    <label
                      key={module}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 font-mono text-xs transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
                        on ? 'border-accent bg-accent-soft text-ink' : 'border-line text-muted hover:border-line-strong'
                      }`}
                    >
                      <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(module)} />
                      <span className={`grid size-4 place-items-center rounded border ${on ? 'border-accent bg-accent text-on-accent' : 'border-line-strong'}`} aria-hidden="true">
                        {on && <Check className="size-3" strokeWidth={3} />}
                      </span>
                      {LABEL[module]}
                      <span className="text-faint">
                        {input}×{output}
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>
          ))}
        </fieldset>

        <div className="mt-7">
          <p className="text-sm font-medium" aria-hidden="true">
            {l.precision}
          </p>
          <div className="mt-2">
            <Segmented
              label={l.precision}
              size="md"
              value={precision}
              onChange={setPrecision}
              options={[
                { value: 'lora', label: l.precisions.lora },
                { value: 'qlora', label: l.precisions.qlora },
              ]}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-bg p-5 sm:p-7" aria-live="polite">
        <p className="label text-faint">{l.trainable}</p>
        <p className="heading mt-2 text-[clamp(2.6rem,6vw,4.2rem)] tabular-nums">{integer(result.total)}</p>
        <p className="mt-1 text-muted">
          <span className="font-mono tabular-nums text-ink">{decimal(result.share * 100, 3)} %</span> {l.share} ·{' '}
          <span className="font-mono tabular-nums">{integer(result.perLayer)}</span> {l.perLayer} × {qwen.layers}
        </p>

        {/* Share of the model, drawn as a bar: the point is how small it is. */}
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-soft">
          <span
            className="block h-full rounded-full bg-accent transition-[width] duration-500"
            style={{ width: `max(${modules.length ? 3 : 0}px, ${result.share * 100}%)` }}
          />
        </div>

        <div className="mt-6 flex items-center gap-4 rounded-xl border border-line p-4">
          <MatrixSketch module={focus} rank={rank} />
          <p className="font-mono text-xs leading-relaxed text-muted">
            {LABEL[focus]}
            <br />
            r × ({MODULE_SHAPE[focus][0]} + {MODULE_SHAPE[focus][1]})
            <br />= <span className="text-ink">{integer(moduleParams(focus, rank))}</span>
          </p>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
          <div>
            <dt className="text-muted">{l.adapterSize}</dt>
            <dd className="mt-0.5 font-mono text-lg tabular-nums">{decimal(result.adapterMb, 1)} MB</dd>
          </div>
          <div>
            <dt className="text-muted">{l.baseMemory}</dt>
            <dd className="mt-0.5 font-mono text-lg tabular-nums">{decimal(qwen.footprintGb[precision], 2)} GB</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted">{l.training}</dt>
            <dd className="mt-0.5 font-mono tabular-nums">
              LoRA {qwen.trainMinutes.lora} min · QLoRA {qwen.trainMinutes.qlora} min
            </dd>
          </div>
        </dl>

        <p
          className={`mt-6 rounded-xl border px-4 py-3 text-sm transition-colors duration-300 ${
            isMeasured ? 'border-accent bg-accent-soft' : 'border-line text-muted'
          }`}
        >
          <span className="font-semibold text-ink">
            {l.measured} · {l.measuredValue}
          </span>
          <span className="block font-mono text-xs">
            {integer(qwen.measuredTrainable)} · {l.matches}
          </span>
        </p>
      </div>
    </div>
  )
}

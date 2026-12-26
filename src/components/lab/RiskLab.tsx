import { useState } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { RISK_LEVELS, computeRisk } from '../../lib/meteorisk'
import type { RiskInput, RiskLevel, WeatherCondition } from '../../lib/meteorisk'
import { Segmented, Slider } from '../visuals/ui'

/** Risk bands, from calm to extreme. Chosen to read on both themes. */
const LEVEL_COLOR: Record<RiskLevel, string> = {
  low: '#3fb37f',
  moderate: '#c9b43a',
  high: '#e8913a',
  very_high: '#e2603a',
  extreme: '#d93b3b',
}

const PRESETS: Record<'calm' | 'heatwave' | 'storm', RiskInput> = {
  calm: { tempMax: 24, precipitation: 0, windSpeed: 12, windGusts: 22, condition: 'normal' },
  heatwave: { tempMax: 41, precipitation: 0, windSpeed: 24, windGusts: 38, condition: 'normal' },
  storm: { tempMax: 19, precipitation: 34, windSpeed: 46, windGusts: 74, condition: 'storm' },
}

const START: RiskInput = { tempMax: 33, precipitation: 12, windSpeed: 28, windGusts: 44, condition: 'normal' }
const CONDITIONS: WeatherCondition[] = ['normal', 'fog', 'storm']

/** Half-circle gauge: 0 on the left, 100 on the right. */
function Gauge({ score, level }: { score: number; level: RiskLevel }) {
  const radius = 92
  const length = Math.PI * radius
  const angle = Math.PI * (1 - score / 100)
  const nx = 110 + Math.cos(angle) * (radius - 18)
  const ny = 110 - Math.sin(angle) * (radius - 18)

  return (
    <svg viewBox="0 0 220 124" className="w-full max-w-[19rem]" aria-hidden="true">
      {RISK_LEVELS.map((band, index) => {
        const start = Math.PI * (1 - index / 5)
        const end = Math.PI * (1 - (index + 1) / 5)
        const x1 = 110 + Math.cos(start - 0.012) * radius
        const y1 = 110 - Math.sin(start - 0.012) * radius
        const x2 = 110 + Math.cos(end + 0.012) * radius
        const y2 = 110 - Math.sin(end + 0.012) * radius
        return (
          <path
            key={band}
            d={`M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2}`}
            fill="none"
            stroke={LEVEL_COLOR[band]}
            strokeWidth="10"
            strokeLinecap="butt"
            opacity={band === level ? 1 : 0.22}
            style={{ transition: 'opacity 0.4s ease' }}
          />
        )
      })}
      <path
        d={`M 18 110 A ${radius} ${radius} 0 0 1 202 110`}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1"
        strokeDasharray={`1 ${length / 20 - 1}`}
        opacity="0.35"
      />
      <line
        x1="110"
        y1="110"
        x2={nx}
        y2={ny}
        stroke="var(--ink)"
        strokeWidth="2.5"
        strokeLinecap="round"
        style={{ transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
      />
      <circle cx="110" cy="110" r="5" fill="var(--ink)" />
    </svg>
  )
}

export function RiskLab() {
  const { t } = useLanguage()
  const r = t.risk
  const [input, setInput] = useState<RiskInput>(START)
  const result = computeRisk(input)
  const set = (patch: Partial<RiskInput>) => setInput((previous) => ({ ...previous, ...patch }))
  const parts = [
    { key: 'temp', label: r.components.temp, score: result.tempScore, weight: 0.3 },
    { key: 'precip', label: r.components.precip, score: result.precipScore, weight: 0.4 },
    { key: 'wind', label: r.components.wind, score: result.windScore, weight: 0.3 },
  ]
  const weighted = parts.reduce((sum, part) => sum + part.score * part.weight, 0)
  const floorWins = result.floor > weighted

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">{r.presetsLabel}</span>
          {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setInput(PRESETS[key])}
              className="rounded-full border border-line px-3 py-1 text-[0.85rem] font-medium transition-colors hover:border-accent hover:text-accent"
            >
              {r.presets[key]}
            </button>
          ))}
        </div>

        <div className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2">
          <Slider label={r.tempMax} unit="°C" min={-5} max={48} value={input.tempMax} onChange={(tempMax) => set({ tempMax })} />
          <Slider label={r.precipitation} unit="mm" min={0} max={80} value={input.precipitation} onChange={(precipitation) => set({ precipitation })} />
          <Slider label={r.windSpeed} unit="km/h" min={0} max={100} value={input.windSpeed} onChange={(windSpeed) => set({ windSpeed })} />
          <Slider label={r.windGusts} unit="km/h" min={0} max={120} value={input.windGusts} onChange={(windGusts) => set({ windGusts })} />
        </div>

        <div className="mt-7">
          <p className="text-sm font-medium" aria-hidden="true">
            {r.condition}
          </p>
          <div className="mt-2">
            <Segmented
              label={r.condition}
              size="md"
              value={input.condition}
              onChange={(condition) => set({ condition })}
              options={CONDITIONS.map((condition) => ({ value: condition, label: r.conditions[condition] }))}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-bg p-5 sm:p-7" aria-live="polite">
        <div className="flex flex-col items-center text-center">
          <Gauge score={result.score} level={result.level} />
          <p className="-mt-3">
            <span className="heading text-7xl tabular-nums">{result.score}</span>
            <span className="ml-1.5 text-muted">{r.outOf}</span>
          </p>
          <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-sm font-semibold">
            <span className="size-2.5 rounded-full" style={{ backgroundColor: LEVEL_COLOR[result.level] }} aria-hidden="true" />
            {r.result} · {r.levels[result.level]}
          </p>
        </div>

        {/* How the score was built: three weighted parts, then the floor. */}
        <div className="mt-7 border-t border-line pt-5">
          <p className="flex justify-between font-mono text-xs text-faint">
            <span>{r.weighted}</span>
            <span className="tabular-nums">{weighted.toFixed(1)}</span>
          </p>
          <div className="relative mt-2 h-3 rounded-full bg-soft">
            <div className="absolute inset-y-0 left-0 flex overflow-hidden rounded-full" style={{ width: '100%' }}>
              {parts.map((part, index) => (
                <span
                  key={part.key}
                  className="h-full transition-[width] duration-500 ease-out"
                  style={{ width: `${part.score * part.weight}%`, backgroundColor: 'var(--accent)', opacity: 1 - index * 0.28 }}
                />
              ))}
            </div>
            {result.floor > 0 && (
              <span
                className="absolute -inset-y-1.5 w-0.5 rounded-full bg-ink transition-[left] duration-500"
                style={{ left: `${result.floor}%` }}
                title={r.components.floor}
              />
            )}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
            {parts.map((part, index) => (
              <div key={part.key}>
                <dt className="flex items-center gap-1.5 text-muted">
                  <span className="size-2 rounded-sm bg-accent" style={{ opacity: 1 - index * 0.28 }} aria-hidden="true" />
                  {part.label}
                </dt>
                <dd className="mt-0.5 font-mono tabular-nums">
                  {part.score}
                  <span className="text-faint"> × {part.weight}</span>
                </dd>
              </div>
            ))}
            <div>
              <dt className="flex items-center gap-1.5 text-muted">
                <span className="h-3 w-0.5 rounded-full bg-ink" aria-hidden="true" />
                {r.components.floor}
              </dt>
              <dd className={`mt-0.5 font-mono tabular-nums ${floorWins ? 'text-warn' : ''}`}>{result.floor}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-faint">{floorWins ? `${r.floorActive}. ${r.floorNote}` : r.floorNote}</p>
        </div>
      </div>
    </div>
  )
}

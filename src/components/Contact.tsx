import { ArrowUp, ArrowUpRight, Check, Copy, Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import { links } from '../data/content'
import { useLanguage } from '../i18n/useLanguage'
import { GitHubIcon, LinkedInIcon } from './BrandIcons'
import { Reveal } from './Reveal'

export function Contact() {
  const { t, lang } = useLanguage()
  const c = t.contact
  const [copied, setCopied] = useState(false)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const localTime = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Casablanca',
    timeZoneName: 'short',
  }).format(now)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${links.email}`
    }
  }

  const channels = [
    { href: links.linkedin, label: 'LinkedIn', icon: <LinkedInIcon className="size-5" />, download: false },
    { href: links.github, label: 'GitHub', icon: <GitHubIcon className="size-5" />, download: false },
    { href: links.cv, label: c.cv, icon: <Download className="size-5" aria-hidden="true" />, download: true },
  ]

  return (
    <footer id="contact" aria-labelledby="contact-title" className="relative isolate overflow-hidden border-t border-line">
      <div className="hero-light opacity-80" aria-hidden="true" />
      <div className="mx-auto max-w-[1320px] px-5 pb-10 pt-24 md:px-10 md:pt-36">
        <Reveal>
          <p className="label flex items-center gap-3 text-faint">
            <span className="text-accent">05</span>
            <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
            {c.eyebrow}
          </p>
          <h2 id="contact-title" className="display mt-6 text-[clamp(3rem,9vw,8.5rem)]">
            <span className="block">{c.title[0]}</span>
            <span className="block text-muted">{c.title[1]}</span>
          </h2>
          <p className="mt-8 max-w-[34rem] text-lg text-muted">{c.body}</p>
          <p className="mt-5 inline-flex items-center gap-2.5 font-mono text-sm text-muted">
            <span className="pulse-dot size-2 rounded-full bg-good" aria-hidden="true" />
            {c.localTime} · <time className="tabular-nums text-ink">{localTime}</time>
          </p>
        </Reveal>

        <Reveal delay={120} className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center">
          <a
            href={`mailto:${links.email}`}
            aria-label={`${c.emailLabel}, ${links.email}`}
            className="group inline-flex items-center justify-between gap-6 rounded-2xl bg-ink px-6 py-5 text-bg transition-transform duration-300 hover:-translate-y-0.5 sm:min-w-[26rem]"
          >
            <span>
              <span className="label block opacity-60">{c.emailLabel}</span>
              <span className="mt-1 block break-all text-lg font-semibold sm:text-xl">{links.email}</span>
            </span>
            <ArrowUpRight className="size-6 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-line-strong px-5 py-5 text-sm font-semibold transition-colors hover:border-ink"
          >
            {copied ? <Check className="size-4 text-good" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
            <span aria-live="polite">{copied ? c.copied : c.copy}</span>
          </button>
        </Reveal>

        <Reveal delay={200}>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
            {channels.map((channel) => (
              <li key={channel.label} className="bg-bg">
                <a
                  href={channel.href}
                  {...(channel.download ? { download: true } : { target: '_blank', rel: 'noreferrer' })}
                  className="group flex items-center justify-between gap-3 px-5 py-4 font-medium transition-colors hover:bg-soft"
                >
                  <span className="flex items-center gap-3">
                    {channel.icon}
                    {channel.label}
                  </span>
                  <ArrowUpRight className="size-4 text-faint transition-colors group-hover:text-accent" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="mt-24 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line pt-6 text-sm text-muted">
          <p>© 2026 · {c.footer}</p>
          <div className="flex items-center gap-6">
            <a href={links.source} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-ink hover:underline">
              {c.source}
            </a>
            <a href="#top" className="inline-flex items-center gap-1.5 hover:text-ink">
              {c.backToTop}
              <ArrowUp className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

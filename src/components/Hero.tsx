import { ArrowRight, Download, Mail, MapPin } from 'lucide-react'
import portrait from '../assets/portrait-cutout.webp'
import { links } from '../data/content'
import { useLanguage } from '../i18n/useLanguage'
import { delay } from '../lib/delay'
import { GitHubIcon, LinkedInIcon } from './BrandIcons'
import { NeuralField } from './NeuralField'

export function Hero() {
  const { t } = useLanguage()
  const h = t.hero

  return (
    <header id="top" className="relative isolate overflow-hidden">
      <div className="hero-light" aria-hidden="true" />

      <div className="relative mx-auto grid min-h-[100svh] max-w-[1320px] grid-rows-[1fr_auto] px-5 pt-24 md:px-10 md:pt-28">
        {/* Network + portrait: one composition on the right. */}
        <div
          className="hero-net fade-in pointer-events-none absolute inset-x-0 top-16 bottom-28 -z-10 md:left-[40%] md:top-14 md:bottom-24"
          style={delay(200)}
          aria-hidden="true"
        >
          <NeuralField className="absolute inset-0 h-full w-full opacity-60 md:opacity-100" />
        </div>

        <p
          className="fade-in label pointer-events-none absolute right-10 top-24 z-10 hidden max-w-[15rem] text-right normal-case tracking-normal text-faint lg:block"
          style={delay(1100)}
          aria-hidden="true"
        >
          {h.figure}
        </p>

        <img
          src={portrait}
          alt={h.portraitAlt}
          width={736}
          height={740}
          fetchPriority="high"
          className="portrait fade-up pointer-events-none absolute bottom-0 right-1/2 hidden w-[clamp(22rem,34vw,31rem)] translate-x-[calc(50%+min(25vw,22rem))] select-none lg:block"
          style={delay(380)}
        />

        <div className="relative z-10 flex flex-col justify-center pb-10 lg:max-w-[62%]">
          <p className="fade-up flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.95rem] text-muted" style={delay(60)}>
            <span className="font-semibold text-ink">Mohamed Elkerymy</span>
            <span className="h-3.5 w-px bg-line-strong" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden="true" />
              {h.location}
            </span>
          </p>

          <h1 className="display mt-6 text-[clamp(3.1rem,10.5vw,4.4rem)] sm:text-[clamp(3.6rem,8.4vw,6.9rem)]">
            <span className="rise" style={delay(120)}>
              <span>{h.headline[0]}</span>
            </span>
            <span className="rise" style={delay(240)}>
              <span className="text-muted">
                {h.headline[1].replace(/\.$/, '')}
                <span className="text-accent">.</span>
              </span>
            </span>
          </h1>

          <p className="fade-up mt-7 max-w-[34rem] text-lg leading-relaxed text-muted md:text-xl" style={delay(520)}>
            {h.intro}
          </p>

          <p className="fade-up mt-6 inline-flex items-start gap-3 self-start rounded-2xl border sm:items-center sm:rounded-full border-line bg-raised/70 py-1.5 pl-3 pr-4 text-[0.92rem] backdrop-blur-sm" style={delay(620)}>
            <span className="pulse-dot mt-[0.45em] size-2 shrink-0 rounded-full bg-good sm:mt-0" aria-hidden="true" />
            {h.availability}
          </p>

          <div className="fade-up mt-8 flex flex-wrap items-center gap-3" style={delay(720)}>
            <a
              href="#work"
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-bg transition-transform duration-300 hover:-translate-y-0.5"
            >
              {h.viewProjects}
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </a>
            <a
              href={links.cv}
              download
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3 font-semibold transition-colors duration-300 hover:border-ink"
            >
              <Download className="size-4" aria-hidden="true" />
              {h.downloadCv}
            </a>

            <ul className="flex items-center gap-1 sm:ml-2">
              {[
                { href: links.github, label: 'GitHub', icon: <GitHubIcon className="size-5" />, external: true },
                { href: links.linkedin, label: 'LinkedIn', icon: <LinkedInIcon className="size-5" />, external: true },
                { href: `mailto:${links.email}`, label: links.email, icon: <Mail className="size-5" aria-hidden="true" />, external: false },
              ].map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    {...(item.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                    aria-label={item.label}
                    className="grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-soft hover:text-ink"
                  >
                    {item.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Mobile and tablet: the portrait follows the text. */}
          <img
            src={portrait}
            alt=""
            width={736}
            height={740}
            className="portrait fade-up pointer-events-none mx-auto mt-10 -mb-10 w-[min(82%,22rem)] select-none lg:hidden"
            style={delay(420)}
          />
        </div>

        <div className="fade-in relative z-10" style={delay(900)}>
          <dl className="grid gap-x-8 gap-y-3 border-t border-line py-5 text-sm sm:grid-cols-3 lg:max-w-[58%]">
            {h.facts.map((fact) => (
              <div key={fact.label}>
                <dt className="label text-faint">{fact.label}</dt>
                <dd className="mt-1 font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>

        </div>
      </div>
    </header>
  )
}

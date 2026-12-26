import { Menu, Moon, Sun, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Lang } from '../data/content'
import { useLanguage } from '../i18n/useLanguage'
import { useTheme } from '../lib/useTheme'

const LANGS: Lang[] = ['fr', 'en']
const SECTIONS = ['work', 'lab', 'experience', 'skills', 'contact'] as const

export function Nav() {
  const { t, lang, setLang } = useLanguage()
  const { theme, toggle } = useTheme()
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? window.scrollY / max : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Highlight the section in the middle of the viewport.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    SECTIONS.forEach((id) => {
      const node = document.getElementById(id)
      if (node) observer.observe(node)
    })
    const hero = document.getElementById('top')
    if (hero) observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const items = SECTIONS.map((id) => ({ id, href: `#${id}`, label: t.nav[id] }))
  const filled = scrolled || open

  return (
    <nav
      aria-label="Navigation"
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${
        filled ? 'border-line bg-bg/80 backdrop-blur-xl' : 'border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-5 md:px-10">
        <a
          href="#top"
          aria-label={t.nav.home}
          className="group flex items-center gap-2.5 font-semibold tracking-tight"
          onClick={() => setOpen(false)}
        >
          <span className="grid size-8 place-items-center rounded-lg bg-ink font-mono text-[0.8rem] font-bold text-bg transition-transform duration-300 group-hover:rotate-[-6deg]">
            ME
          </span>
          <span className="hidden sm:inline">Mohamed Elkerymy</span>
        </a>

        <div className="flex items-center gap-1 md:gap-5">
          <ul className="hidden items-center gap-1 text-[0.92rem] md:flex">
            {items.map((item) => {
              const current = active === item.id
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    aria-current={current ? 'location' : undefined}
                    className={`relative rounded-full px-3.5 py-2 transition-colors duration-300 ${
                      current ? 'text-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {current && <span className="absolute inset-0 -z-10 rounded-full bg-soft" aria-hidden="true" />}
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>

          <div
            role="group"
            aria-label={t.nav.language}
            className="flex items-center rounded-full border border-line p-0.5 font-mono text-xs font-semibold"
          >
            {LANGS.map((code) => {
              const isActive = code === lang
              return (
                <button
                  key={code}
                  type="button"
                  lang={code}
                  aria-pressed={isActive}
                  onClick={() => setLang(code)}
                  className={`rounded-full px-2.5 py-1.5 uppercase transition-colors duration-300 ${
                    isActive ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
                  }`}
                >
                  {code}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? t.nav.themeToLight : t.nav.themeToDark}
            className="grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-soft hover:text-ink"
          >
            {theme === 'dark' ? <Sun className="size-[1.15rem]" /> : <Moon className="size-[1.15rem]" />}
          </button>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            className="grid size-10 place-items-center rounded-full hover:bg-soft md:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <span
        className="absolute bottom-[-1px] left-0 h-px bg-accent transition-opacity duration-300"
        style={{ width: `${progress * 100}%`, opacity: scrolled ? 1 : 0 }}
        aria-hidden="true"
      />

      {open && (
        <ul id="mobile-menu" className="border-t border-line px-5 pb-5 pt-2 md:hidden">
          {items.map((item, index) => (
            <li key={item.id} className="border-b border-line last:border-b-0">
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                className="subheading flex items-baseline gap-4 py-4 text-2xl"
              >
                <span className="label text-faint">0{index + 1}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </nav>
  )
}

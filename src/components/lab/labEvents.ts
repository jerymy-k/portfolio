export type LabTab = 'risk' | 'lora' | 'promo'

const EVENT = 'lab:open'

/** Asks the Lab section to show a tab (used by links elsewhere on the page). */
export function openLab(tab: LabTab) {
  window.dispatchEvent(new CustomEvent<LabTab>(EVENT, { detail: tab }))
}

export function onOpenLab(handler: (tab: LabTab) => void) {
  const listener = (event: Event) => handler((event as CustomEvent<LabTab>).detail)
  window.addEventListener(EVENT, listener)
  return () => window.removeEventListener(EVENT, listener)
}

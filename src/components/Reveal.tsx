import type { CSSProperties, ElementType, ReactNode } from 'react'
import { useInView } from '../lib/useReveal'

type RevealProps = {
  as?: ElementType
  delay?: number
  className?: string
  children: ReactNode
}

/** Fades and lifts its content the first time it enters the viewport. */
export function Reveal({ as: Tag = 'div', delay = 0, className, children }: RevealProps) {
  const { ref, inView } = useInView<HTMLElement>()
  return (
    <Tag
      ref={ref}
      data-reveal=""
      data-visible={inView ? 'true' : 'false'}
      className={className}
      style={{ '--delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}

import { useEffect, useRef, type ReactNode } from 'react'

export function Screen({ title, children, home = false }: { title: string; children: ReactNode; home?: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null)
  /* A screen reader starts at the title of the new screen. */
  useEffect(() => {
    scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [])
  return (
    <main className="screen">
      {!home && (
        <a className="link" href="#">
          Quitter
        </a>
      )}
      <h1 ref={heading} tabIndex={-1}>
        {title}
      </h1>
      {children}
    </main>
  )
}

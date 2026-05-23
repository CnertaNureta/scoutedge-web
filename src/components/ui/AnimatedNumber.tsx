'use client'

import { useEffect, useRef, useState } from 'react'

interface AnimatedNumberProps {
  value: number
  duration?: number
  decimals?: number
  suffix?: string
  prefix?: string
  className?: string
  style?: React.CSSProperties
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function AnimatedNumber({
  value,
  duration = 1200,
  decimals = 0,
  suffix = '',
  prefix = '',
  className = '',
  style,
}: AnimatedNumberProps) {
  // Initialize to the real value so the server-rendered HTML (and the
  // first client paint, before hydration effects run) shows the true
  // number — crawlers and no-JS users must never see a placeholder 0.
  const [displayed, setDisplayed] = useState(value)
  const ref = useRef<HTMLSpanElement>(null)
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplayed(value)
      hasAnimated.current = true
      return
    }

    // Count-up is a client-only progressive enhancement: reset to 0 and
    // animate toward the real value once the element scrolls into view.
    setDisplayed(0)

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true
          const start = performance.now()
          const animate = (now: number) => {
            const elapsed = now - start
            const progress = Math.min(elapsed / duration, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            setDisplayed(eased * value)
            if (progress < 1) requestAnimationFrame(animate)
          }
          requestAnimationFrame(animate)
        }
      },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [value, duration])

  return (
    <span ref={ref} className={`font-mono ${className}`} style={style}>
      {prefix}{displayed.toFixed(decimals)}{suffix}
    </span>
  )
}

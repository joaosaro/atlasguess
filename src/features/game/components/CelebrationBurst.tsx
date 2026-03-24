import type { CSSProperties } from 'react'
import { useEffect, useState } from 'react'

const PARTICLES = [
  { angle: -82, distance: 104, delay: 0, size: 14, hue: 'gold' },
  { angle: -66, distance: 136, delay: 40, size: 11, hue: 'mint' },
  { angle: -46, distance: 156, delay: 10, size: 13, hue: 'orange' },
  { angle: -24, distance: 124, delay: 70, size: 10, hue: 'gold' },
  { angle: -6, distance: 146, delay: 30, size: 11, hue: 'mint' },
  { angle: 16, distance: 164, delay: 85, size: 14, hue: 'orange' },
  { angle: 38, distance: 134, delay: 20, size: 10, hue: 'gold' },
  { angle: 58, distance: 112, delay: 60, size: 13, hue: 'mint' },
  { angle: 94, distance: 100, delay: 45, size: 11, hue: 'orange' },
  { angle: 122, distance: 138, delay: 15, size: 14, hue: 'gold' },
  { angle: 146, distance: 118, delay: 95, size: 10, hue: 'mint' },
  { angle: 172, distance: 96, delay: 35, size: 11, hue: 'orange' },
]

function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches)

    updatePreference()

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', updatePreference)
      return () => mediaQuery.removeEventListener('change', updatePreference)
    }

    mediaQuery.addListener(updatePreference)
    return () => mediaQuery.removeListener(updatePreference)
  }, [])

  return prefersReducedMotion
}

interface CelebrationBurstProps {
  burstId: number | null
  onComplete: () => void
}

export function CelebrationBurst({
  burstId,
  onComplete,
}: CelebrationBurstProps) {
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (burstId === null || prefersReducedMotion) {
      return
    }

    const timeoutId = window.setTimeout(onComplete, 1400)
    return () => window.clearTimeout(timeoutId)
  }, [burstId, onComplete, prefersReducedMotion])

  if (burstId === null || prefersReducedMotion) {
    return null
  }

  return (
    <div
      className="celebration-burst"
      data-testid="celebration-burst"
      aria-hidden="true"
      key={burstId}
    >
      <div className="celebration-burst-core" />
      {PARTICLES.map((particle, index) => (
        <span
          key={`${burstId}-${index}`}
          className="celebration-burst-particle"
          style={
            {
              '--burst-angle': `${particle.angle}deg`,
              '--burst-distance': `${particle.distance}px`,
              '--burst-delay': `${particle.delay}ms`,
              '--burst-size': `${particle.size}px`,
              '--burst-particle': `var(--burst-${particle.hue})`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

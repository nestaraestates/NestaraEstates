'use client'

import { useEffect, useRef, useState } from 'react'

interface PhotorealScrollBuildProps {
  progress: number
}

const BUILD_IMAGES = [
  '/showcase/build-1-plot.webp',
  '/showcase/build-2-frame.webp',
  '/showcase/build-3-glass.webp',
  '/showcase/build-4-final.webp',
]

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

export function PhotorealScrollBuild({ progress }: PhotorealScrollBuildProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [hasEntered, setHasEntered] = useState(false)

  useEffect(() => {
    const el = hostRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEntered(true)
          observer.disconnect()
        }
      },
      { rootMargin: '320px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Smooth cross-dissolve weights across the 4 pixel-locked architectural stages
  const s2Opacity = clamp01((progress - 0.16) / 0.22)
  const s3Opacity = clamp01((progress - 0.44) / 0.22)
  const s4Opacity = clamp01((progress - 0.72) / 0.22)
  const subtleZoom = 1 + progress * 0.045

  const opacities = [1, s2Opacity, s3Opacity, s4Opacity]

  return (
    <div ref={hostRef} className="relative h-full w-full overflow-hidden bg-zinc-950 select-none">
      {hasEntered &&
        BUILD_IMAGES.map((src, idx) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            loading="lazy"
            decoding="async"
            alt={`Architectural construction stage ${idx + 1}`}
            style={{
              opacity: opacities[idx],
              transform: `scale(${subtleZoom})`,
            }}
            className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-300 ease-out"
          />
        ))}

      {/* Cinematic bottom & top subtle vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35" />
    </div>
  )
}

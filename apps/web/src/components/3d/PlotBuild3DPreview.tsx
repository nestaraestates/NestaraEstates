'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createArchitecturalPalette, disposeThreeHierarchy } from './proceduralMaterials'
import { detectWebGLSupport, prefersReducedMotion, type LightingMode } from './types'

interface PlotBuild3DPreviewProps {
  plotSqft?: number
  floorsCount?: number
  progress?: number // 0 to 1 for build assembly stage (defaults to 1 = full house)
  lighting?: LightingMode
  heightClassName?: string
  badgeText?: string
}

export function PlotBuild3DPreview({
  plotSqft = 2400,
  floorsCount = 2,
  progress = 1,
  lighting = 'dusk',
  heightClassName = 'h-[320px] sm:h-[400px]',
  badgeText,
}: PlotBuild3DPreviewProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [fallback, setFallback] = useState(() => prefersReducedMotion() || !detectWebGLSupport())

  const progressRef = useRef(progress)
  useEffect(() => {
    progressRef.current = progress
  }, [progress])

  useEffect(() => {
    const host = hostRef.current
    if (!host || fallback) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    } catch {
      const t = window.setTimeout(() => setFallback(true), 0)
      return () => window.clearTimeout(t)
    }

    const w = Math.max(host.clientWidth, 1)
    const h = Math.max(host.clientHeight, 1)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(w, h)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping

    host.innerHTML = ''
    host.appendChild(renderer.domElement)

    const isDusk = lighting === 'dusk'
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(isDusk ? '#090f17' : '#e0eef8')
    scene.fog = new THREE.FogExp2(isDusk ? '#090f17' : '#e0eef8', 0.02)

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.2, 80)
    camera.position.set(10.5, 7.2, 11.2)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 1.8, 0)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.maxPolarAngle = Math.PI / 2 - 0.04
    controls.minDistance = 5.5
    controls.maxDistance = 22

    const hemi = new THREE.HemisphereLight(
      isDusk ? '#64748b' : '#ffffff',
      isDusk ? '#0f172a' : '#94a3b8',
      isDusk ? 0.85 : 1.25
    )
    scene.add(hemi)

    const sun = new THREE.DirectionalLight(isDusk ? '#fbbf24' : '#fff7ed', isDusk ? 1.45 : 2.15)
    sun.position.set(10, 15, 9)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    scene.add(sun)

    const palette = createArchitecturalPalette(lighting)
    const group = new THREE.Group()
    scene.add(group)

    // Plot footprint scale driven cleanly by plotSqft
    const footScale = Math.max(0.75, Math.min(1.45, Math.sqrt(Math.max(plotSqft, 600) / 2400)))
    const plotW = 7.2 * footScale
    const plotD = 6.2 * footScale

    // Earth & surveyed plot slab
    const soil = new THREE.Mesh(new THREE.BoxGeometry(plotW + 1.8, 0.25, plotD + 1.8), palette.plazaStone)
    soil.position.y = -0.13
    soil.receiveShadow = true
    group.add(soil)

    const turf = new THREE.Mesh(new THREE.BoxGeometry(plotW, 0.08, plotD), palette.greenery)
    turf.position.y = 0.02
    turf.receiveShadow = true
    group.add(turf)

    // Stage 1: Foundation Plinth (always visible from progress >= 0.05)
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(plotW * 0.72, 0.36, plotD * 0.68),
      palette.concrete
    )
    plinth.position.set(0, 0.2, 0)
    plinth.castShadow = true
    plinth.receiveShadow = true
    group.add(plinth)

    // Stage 2..N: Parametric Floors (G through G+3)
    const floorAssemblies: { frame: THREE.Group; envelope: THREE.Group; threshold: number }[] = []
    const safeFloors = Math.max(1, Math.min(4, floorsCount))
    const floorHeight = 1.35
    const bW = plotW * 0.64
    const bD = plotD * 0.58

    for (let f = 0; f < safeFloors; f++) {
      const yBase = 0.38 + f * floorHeight
      const frame = new THREE.Group()
      const envelope = new THREE.Group()

      // Structural columns at 4 corners + 2 midpoints
      const colGeo = new THREE.BoxGeometry(0.16, floorHeight, 0.16)
      const colOffsets: [number, number][] = [
        [-bW / 2 + 0.12, -bD / 2 + 0.12],
        [bW / 2 - 0.12, -bD / 2 + 0.12],
        [-bW / 2 + 0.12, bD / 2 - 0.12],
        [bW / 2 - 0.12, bD / 2 - 0.12],
        [0, -bD / 2 + 0.12],
        [0, bD / 2 - 0.12],
      ]
      colOffsets.forEach(([cx, cz]) => {
        const col = new THREE.Mesh(colGeo, palette.darkMullion)
        col.position.set(cx, yBase + floorHeight / 2, cz)
        col.castShadow = true
        frame.add(col)
      })

      // Upper RCC floor slab
      const slab = new THREE.Mesh(new THREE.BoxGeometry(bW + 0.3, 0.12, bD + 0.3), palette.concrete)
      slab.position.set(f % 2 === 1 ? 0.18 : 0, yBase + floorHeight, 0.08)
      slab.castShadow = true
      frame.add(slab)

      // Glazing & Timber architectural envelope
      const glassWall = new THREE.Mesh(
        new THREE.BoxGeometry(bW - 0.25, floorHeight - 0.14, bD - 0.25),
        palette.glass
      )
      glassWall.position.set(f % 2 === 1 ? 0.15 : 0, yBase + floorHeight / 2, 0)
      glassWall.castShadow = true
      envelope.add(glassWall)

      const timberLouver = new THREE.Mesh(
        new THREE.BoxGeometry(bW * 0.32, floorHeight - 0.12, bD + 0.08),
        palette.timber
      )
      timberLouver.position.set(f % 2 === 0 ? -bW * 0.26 : bW * 0.26, yBase + floorHeight / 2, 0)
      timberLouver.castShadow = true
      envelope.add(timberLouver)

      group.add(frame, envelope)
      floorAssemblies.push({
        frame,
        envelope,
        threshold: 0.24 + (f / Math.max(safeFloors, 1)) * 0.45,
      })
    }

    // Stage 4: Finishing Rooftop Pergola & Lap Pool
    const finishGroup = new THREE.Group()
    const pergola = new THREE.Mesh(new THREE.BoxGeometry(bW * 0.7, 0.12, bD * 0.6), palette.timber)
    pergola.position.set(0, 0.38 + safeFloors * floorHeight + 0.55, 0)
    pergola.castShadow = true
    finishGroup.add(pergola)

    const lapPool = new THREE.Mesh(
      new THREE.BoxGeometry(bW * 0.6, 0.1, 0.95),
      palette.water
    )
    lapPool.position.set(0, 0.07, plotD * 0.38)
    finishGroup.add(lapPool)
    group.add(finishGroup)

    const onResize = () => {
      if (!host) return
      const nw = Math.max(host.clientWidth, 1)
      const nh = Math.max(host.clientHeight, 1)
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(host)

    let visible = true
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 }
    )
    io.observe(host)

    const clock = new THREE.Clock()
    let rafId = 0

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      if (!visible) return

      const p = progressRef.current
      floorAssemblies.forEach((item) => {
        const frameVisible = p >= item.threshold
        const envVisible = p >= item.threshold + 0.18
        item.frame.visible = frameVisible
        item.envelope.visible = envVisible
      })
      finishGroup.visible = p >= 0.86

      group.rotation.y = Math.sin(clock.elapsedTime * 0.18) * 0.12
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      controls.dispose()
      palette.dispose()
      disposeThreeHierarchy(scene)
      renderer.dispose()
      host.innerHTML = ''
    }
  }, [plotSqft, floorsCount, lighting, fallback])

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl bg-[#090f17] ${heightClassName}`}>
      {fallback ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src="/showcase/build-4-final.webp"
          alt="Conceptual 3D home build study"
          className="h-full w-full object-cover"
        />
      ) : (
        <div ref={hostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      )}

      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
        <span className="rounded-full border border-white/15 bg-zinc-950/80 px-3 py-1 text-[11px] font-bold text-emerald-400 backdrop-blur-md">
          {badgeText || `Live 3D Parametrics · ${plotSqft} sq.ft · ${floorsCount} Floor${floorsCount > 1 ? 's' : ''}`}
        </span>
        <span className="hidden sm:inline-flex rounded-full border border-white/15 bg-zinc-950/75 px-2.5 py-1 text-[10px] font-semibold text-zinc-300 backdrop-blur-md">
          Drag to Orbit 360°
        </span>
      </div>
    </div>
  )
}

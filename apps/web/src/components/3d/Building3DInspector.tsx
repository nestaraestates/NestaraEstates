'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Building2, Eye, Layers, RotateCcw, Sun, Sunset } from 'lucide-react'
import { createArchitecturalPalette, disposeThreeHierarchy } from './proceduralMaterials'
import { detectWebGLSupport, prefersReducedMotion, type LightingMode } from './types'

export type InspectorViewMode = 'exterior' | 'interior' | 'courtyard'

export interface InspectorFloorBand {
  level: number
  label: string
  subtitle: string
}

export const DEFAULT_FLOOR_BANDS: InspectorFloorBand[] = [
  { level: 18, label: 'Crown Zone', subtitle: 'Panoramic Sky Architecture' },
  { level: 14, label: 'Upper Zone', subtitle: 'Horizon Corner Study' },
  { level: 10, label: 'Mid-Rise Zone', subtitle: 'Balanced Daylight Plate' },
  { level: 6, label: 'Podium Zone', subtitle: 'Garden & Terrace Flow' },
]

export interface RoomZoneMeta {
  id: string
  label: string
  focus: string
  pos: [number, number, number]
  camPos: [number, number, number]
}

export const CUTAWAY_ROOMS: RoomZoneMeta[] = [
  {
    id: 'living',
    label: 'Living Lounge',
    focus: 'Double-aspect glazing & timber ceiling',
    pos: [-1.4, 0.7, 0.9],
    camPos: [-3.5, 4.4, 5.2],
  },
  {
    id: 'kitchen',
    label: 'Kitchen & Dining',
    focus: 'Monolithic island & social gallery',
    pos: [1.6, 0.7, 0.7],
    camPos: [3.6, 4.3, 4.8],
  },
  {
    id: 'master',
    label: 'Master Suite',
    focus: 'Private corner glazing & dressing',
    pos: [-1.5, 0.7, -1.6],
    camPos: [-4.2, 4.2, -4.4],
  },
  {
    id: 'terrace',
    label: 'Private Terrace',
    focus: 'Cantilevered outdoor deck',
    pos: [0.2, 0.6, 2.7],
    camPos: [1.2, 3.6, 6.4],
  },
]

interface Building3DInspectorProps {
  title?: string
  subtitle?: string
  lighting?: LightingMode
  onLightingChange?: (mode: LightingMode) => void
  viewMode?: InspectorViewMode
  onViewModeChange?: (mode: InspectorViewMode) => void
  selectedLevel?: number
  onSelectLevel?: (level: number) => void
  activeRoomId?: string | null
  onSelectRoom?: (roomId: string) => void
  floorCountHint?: number
  bhkHint?: number | null
  propertyTypeHint?: string | null
  areaSqftHint?: number | null
  heightClassName?: string
  disclosureLabel?: string
}

export function Building3DInspector({
  title = 'Interactive Architectural Study',
  subtitle,
  lighting: controlledLighting,
  onLightingChange,
  viewMode: controlledViewMode,
  onViewModeChange,
  selectedLevel: controlledLevel,
  onSelectLevel,
  activeRoomId: controlledRoomId,
  onSelectRoom,
  bhkHint = 3,
  propertyTypeHint = 'APARTMENT',
  areaSqftHint = 1850,
  heightClassName = 'h-[420px] sm:h-[520px]',
  disclosureLabel = 'Representative 3D Massing & Interior Light Study',
}: Building3DInspectorProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const roomPinRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const [internalLighting, setInternalLighting] = useState<LightingMode>('dusk')
  const [internalView, setInternalView] = useState<InspectorViewMode>('exterior')
  const [internalLevel, setInternalLevel] = useState<number>(6)
  const [internalRoomId, setInternalRoomId] = useState<string>('living')

  const lighting = controlledLighting ?? internalLighting
  const viewMode = controlledViewMode ?? internalView
  const selectedLevel = controlledLevel ?? internalLevel
  const activeRoomId = controlledRoomId ?? internalRoomId

  const [webglUnsupported, setWebglUnsupported] = useState(() => !detectWebGLSupport())
  const [reducedMotion] = useState(() => prefersReducedMotion())
  const [ready, setReady] = useState(false)

  const floorBandMeshesRef = useRef<Record<number, THREE.Mesh>>({})
  const flightRef = useRef<{
    cam: THREE.Vector3
    target: THREE.Vector3
    active: boolean
  }>({
    cam: new THREE.Vector3(10.5, 8.2, 12.2),
    target: new THREE.Vector3(0, 3.2, 0),
    active: false,
  })

  const setView = (next: InspectorViewMode) => {
    setInternalView(next)
    onViewModeChange?.(next)
  }

  const handleToggleLighting = () => {
    const next: LightingMode = lighting === 'dusk' ? 'daylight' : 'dusk'
    setInternalLighting(next)
    onLightingChange?.(next)
  }

  const focusRoom = (roomId: string) => {
    setInternalRoomId(roomId)
    onSelectRoom?.(roomId)
    const room = CUTAWAY_ROOMS.find((r) => r.id === roomId)
    if (room && viewMode === 'interior') {
      flightRef.current = {
        cam: new THREE.Vector3(...room.camPos),
        target: new THREE.Vector3(...room.pos),
        active: true,
      }
    }
  }

  // Trigger camera flight when switching Exterior / Interior / Courtyard
  useEffect(() => {
    if (viewMode === 'exterior') {
      flightRef.current = {
        cam: new THREE.Vector3(10.5, 8.2, 12.2),
        target: new THREE.Vector3(0, 3.3, 0),
        active: true,
      }
    } else if (viewMode === 'courtyard') {
      flightRef.current = {
        cam: new THREE.Vector3(-8.2, 2.9, 9.6),
        target: new THREE.Vector3(0, 1.4, 0),
        active: true,
      }
    } else {
      const r = CUTAWAY_ROOMS.find((rm) => rm.id === activeRoomId) ?? CUTAWAY_ROOMS[0]
      flightRef.current = {
        cam: new THREE.Vector3(...r.camPos),
        target: new THREE.Vector3(...r.pos),
        active: true,
      }
    }
  }, [viewMode, activeRoomId])

  useEffect(() => {
    const host = hostRef.current
    if (!host || reducedMotion || webglUnsupported) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    } catch {
      const t = window.setTimeout(() => setWebglUnsupported(true), 0)
      return () => window.clearTimeout(t)
    }

    const width = Math.max(host.clientWidth, 1)
    const height = Math.max(host.clientHeight, 1)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.5))
    renderer.setSize(width, height)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping

    host.innerHTML = ''
    host.appendChild(renderer.domElement)

    const isDusk = lighting === 'dusk'
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(isDusk ? '#0a121c' : '#e2edf7')
    scene.fog = new THREE.FogExp2(isDusk ? '#0a121c' : '#e2edf7', 0.018)

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.15, 100)
    camera.position.copy(flightRef.current.cam)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.copy(flightRef.current.target)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.maxPolarAngle = Math.PI / 2 - 0.04
    controls.minDistance = 4
    controls.maxDistance = 24
    controls.enableZoom = true

    const hemi = new THREE.HemisphereLight(
      isDusk ? '#64748b' : '#ffffff',
      isDusk ? '#0f172a' : '#94a3b8',
      isDusk ? 0.85 : 1.25
    )
    scene.add(hemi)

    const sun = new THREE.DirectionalLight(isDusk ? '#fdba74' : '#fff7ed', isDusk ? 1.45 : 2.2)
    sun.position.set(12, 16, 10)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    scene.add(sun)

    const rimLight = new THREE.DirectionalLight(isDusk ? '#38bdf8' : '#e2e8f0', 0.6)
    rimLight.position.set(-10, 8, -10)
    scene.add(rimLight)

    const palette = createArchitecturalPalette(lighting)
    const root = new THREE.Group()
    scene.add(root)

    // Base plinth & reflecting courtyard pool
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.3, 10.5), palette.plazaStone)
    plinth.position.y = -0.15
    plinth.receiveShadow = true
    root.add(plinth)

    const pool = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.08, 2.2), palette.water)
    pool.position.set(0, 0.02, 3.85)
    root.add(pool)

    const pickables: THREE.Object3D[] = []
    floorBandMeshesRef.current = {}

    if (viewMode !== 'interior') {
      // EXTERIOR / COURTYARD ARCHITECTURAL BUILDING ASSEMBLY
      const rawType = (propertyTypeHint || '').toUpperCase()
      const isPlot = rawType.includes('PLOT') || rawType.includes('LAND')
      const isVilla = !isPlot && (rawType.includes('VILLA') || rawType.includes('INDEPENDENT') || rawType.includes('HOUSE'))
      const areaFactor = Math.max(0.85, Math.min(1.35, (areaSqftHint || 1800) / 1800))

      const podium = new THREE.Mesh(
        new THREE.BoxGeometry(6.8 * areaFactor, 0.55, 5.8 * areaFactor),
        palette.limestone
      )
      podium.position.y = 0.28
      podium.castShadow = true
      podium.receiveShadow = true
      root.add(podium)

      if (isPlot) {
        // Surveyed Architectural Plot with Green Meadow, Boundary Bollards & Site Pavilion
        const plotTurf = new THREE.Mesh(
          new THREE.BoxGeometry(6.1 * areaFactor, 0.14, 5.1 * areaFactor),
          palette.greenery
        )
        plotTurf.position.y = 0.62
        plotTurf.receiveShadow = true
        root.add(plotTurf)

        const corners: [number, number][] = [
          [-2.8 * areaFactor, -2.3 * areaFactor],
          [2.8 * areaFactor, -2.3 * areaFactor],
          [-2.8 * areaFactor, 2.3 * areaFactor],
          [2.8 * areaFactor, 2.3 * areaFactor],
        ]
        corners.forEach(([cx, cz]) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.3, 0.24), palette.darkMullion)
          post.position.set(cx, 1.25, cz)
          post.castShadow = true
          root.add(post)

          const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.3), palette.accentEmissive)
          beacon.position.set(cx, 1.94, cz)
          root.add(beacon)
        })

        // Representative Glass Site Pavilion
        const pavilion = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 2.0), palette.timber)
        pavilion.position.set(0, 1.32, -0.3)
        pavilion.castShadow = true
        root.add(pavilion)

        const pavilionRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 2.5), palette.concrete)
        pavilionRoof.position.set(0, 2.05, -0.3)
        root.add(pavilionRoof)
      } else if (isVilla) {
        // Entrance glass canopy
        const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.3), palette.darkMullion)
        canopy.position.set(0, 1.18, 2.8 * areaFactor)
        root.add(canopy)

        const lowerWing = new THREE.Mesh(new THREE.BoxGeometry(5.6 * areaFactor, 1.8, 3.8), palette.glass)
        lowerWing.position.set(-0.3, 1.5, -0.3)
        lowerWing.castShadow = true
        root.add(lowerWing)

        const upperCantilever = new THREE.Mesh(new THREE.BoxGeometry(4.8 * areaFactor, 1.7, 3.5), palette.timber)
        upperCantilever.position.set(0.45, 3.25, 0.1)
        upperCantilever.castShadow = true
        root.add(upperCantilever)

        const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(5.4 * areaFactor, 0.18, 4.0), palette.concrete)
        roofSlab.position.set(0.45, 4.2, 0.1)
        root.add(roofSlab)
      } else {
        // Multi-zone Architectural Tower with clickable interactive Floor Plates
        const towerBase = new THREE.Mesh(
          new THREE.BoxGeometry(6.4 * areaFactor, 0.9, 5.2 * areaFactor),
          palette.limestone
        )
        towerBase.position.y = 0.95
        towerBase.castShadow = true
        root.add(towerBase)

        const mainCore = new THREE.Mesh(new THREE.BoxGeometry(4.6, 6.2, 3.8), palette.glass)
        mainCore.position.set(-0.2, 4.45, -0.1)
        mainCore.castShadow = true
        root.add(mainCore)

        const verticalFin = new THREE.Mesh(new THREE.BoxGeometry(1.15, 7.1, 4.1), palette.timber)
        verticalFin.position.set(2.05, 4.9, -0.1)
        verticalFin.castShadow = true
        root.add(verticalFin)

        const zoneHeights = [
          { level: 6, y: 2.0 },
          { level: 10, y: 3.5 },
          { level: 14, y: 5.0 },
          { level: 18, y: 6.5 },
        ]
        zoneHeights.forEach(({ level, y }) => {
          const isSel = level === selectedLevel
          const slabMat = new THREE.MeshStandardMaterial({
            color: isSel ? '#10b981' : '#94a3b8',
            emissive: isSel ? '#10b981' : '#000000',
            emissiveIntensity: isSel ? 0.55 : 0,
            roughness: 0.35,
          })
          const slab = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 4.45), slabMat)
          slab.position.set(-0.2, y, -0.1)
          slab.castShadow = true
          slab.userData.floorLevel = level
          root.add(slab)
          floorBandMeshesRef.current[level] = slab
          pickables.push(slab)
        })

        // Rooftop pergola crown
        const crown = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.22, 4.1), palette.concrete)
        crown.position.set(-0.2, 7.65, -0.1)
        root.add(crown)
      }
    } else {
      // 3D INTERIOR / SPATIAL CUTAWAY LAYOUT
      const oakFloor = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.24, 6.2), palette.timber)
      oakFloor.position.set(0, 0.12, -0.2)
      oakFloor.receiveShadow = true
      root.add(oakFloor)

      // Extended Private Terrace Balcony Deck
      const terrace = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 1.8), palette.plazaStone)
      terrace.position.set(0, 0.11, 3.2)
      terrace.receiveShadow = true
      root.add(terrace)

      const glassRail = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 0.06), palette.glass)
      glassRail.position.set(0, 0.48, 4.06)
      root.add(glassRail)

      // Cutaway Structural Back & Side Walls
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.9, 0.18), palette.limestone)
      backWall.position.set(0, 1.15, -3.2)
      backWall.castShadow = true
      root.add(backWall)

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.9, 6.2), palette.limestone)
      leftWall.position.set(-3.7, 1.15, -0.2)
      leftWall.castShadow = true
      root.add(leftWall)

      // Partition dividing Master wing vs Living wing
      const divider = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.65, 0.14), palette.concrete)
      divider.position.set(-1.8, 1.0, -0.4)
      divider.castShadow = true
      root.add(divider)

      // Furniture Massing: L-Shape Sofa + Coffee Table (Living Lounge)
      const sofaMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.75 })
      const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 0.85), sofaMat)
      sofaBase.position.set(-1.5, 0.44, 0.9)
      sofaBase.castShadow = true
      root.add(sofaBase)

      const table = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.26, 0.65), palette.limestone)
      table.position.set(-1.5, 0.37, 1.8)
      root.add(table)

      // Kitchen Monolithic Island & Cabinets
      const island = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.58, 0.8), palette.limestone)
      island.position.set(1.8, 0.52, 0.65)
      island.castShadow = true
      root.add(island)

      // Dining Table & Chairs massing
      const dining = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.48, 0.9), palette.timber)
      dining.position.set(1.9, 0.48, -1.3)
      dining.castShadow = true
      root.add(dining)

      // Master Bed Massing (scaled for bhkHint >= 2)
      if ((bhkHint ?? 2) >= 1) {
        const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.36, 1.95), palette.warmInteriorGlow)
        bedFrame.position.set(-1.9, 0.42, -1.8)
        bedFrame.castShadow = true
        root.add(bedFrame)
      }
    }

    const readyTimer = window.setTimeout(() => setReady(true), 0)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let downX = 0
    let downY = 0

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX
      downY = e.clientY
      flightRef.current.active = false
    }

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(pickables, false)
      if (hits.length > 0) {
        const lvl = hits[0].object.userData?.floorLevel
        if (typeof lvl === 'number') {
          setInternalLevel(lvl)
          onSelectLevel?.(lvl)
          flightRef.current = {
            cam: new THREE.Vector3(9.2, hits[0].object.position.y + 2.2, 10.6),
            target: new THREE.Vector3(0, hits[0].object.position.y, 0),
            active: true,
          }
        }
      }
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointerup', onPointerUp)

    const onResize = () => {
      if (!host) return
      const w = Math.max(host.clientWidth, 1)
      const h = Math.max(host.clientHeight, 1)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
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

    const projVec = new THREE.Vector3()
    const clock = new THREE.Clock()
    let rafId = 0

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      if (!visible) return

      const dt = Math.min(clock.getDelta(), 0.05)

      // Update slab highlight states smoothly
      Object.entries(floorBandMeshesRef.current).forEach(([lvlStr, mesh]) => {
        const isSel = Number(lvlStr) === selectedLevel
        const mat = mesh.material as THREE.MeshStandardMaterial
        mat.color.set(isSel ? '#10b981' : '#94a3b8')
        mat.emissive.set(isSel ? '#10b981' : '#000000')
        mat.emissiveIntensity = isSel ? 0.65 : 0
      })

      if (flightRef.current.active) {
        camera.position.lerp(flightRef.current.cam, Math.min(1, dt * 4.5))
        controls.target.lerp(flightRef.current.target, Math.min(1, dt * 4.5))
        if (camera.position.distanceTo(flightRef.current.cam) < 0.06) {
          flightRef.current.active = false
        }
      }

      controls.update()
      renderer.render(scene, camera)

      if (viewMode === 'interior') {
        const cw = host.clientWidth
        const ch = host.clientHeight
        CUTAWAY_ROOMS.forEach((rm) => {
          const el = roomPinRefs.current[rm.id]
          if (!el) return
          projVec.set(rm.pos[0], rm.pos[1] + 0.55, rm.pos[2]).project(camera)
          const sx = (projVec.x * 0.5 + 0.5) * cw
          const sy = (-projVec.y * 0.5 + 0.5) * ch
          if (projVec.z < -1 || projVec.z > 1) {
            el.style.opacity = '0'
          } else {
            el.style.opacity = '1'
            el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`
          }
        })
      }
    }

    animate()

    return () => {
      window.clearTimeout(readyTimer)
      window.cancelAnimationFrame(rafId)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      ro.disconnect()
      io.disconnect()
      controls.dispose()
      palette.dispose()
      disposeThreeHierarchy(scene)
      renderer.dispose()
      host.innerHTML = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lighting, viewMode, bhkHint, propertyTypeHint, areaSqftHint])

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl bg-[#0a121c] ${heightClassName}`}>
      {(webglUnsupported || reducedMotion) ? (
        <div className="relative h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={viewMode === 'interior' ? '/showcase/floorplan-cutaway.webp' : '/showcase/tower-dusk.webp'}
            alt={title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/45" />
        </div>
      ) : (
        <div ref={hostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      )}

      {/* Room Pin Overlays in 3D Cutaway Mode */}
      {!webglUnsupported &&
        !reducedMotion &&
        ready &&
        viewMode === 'interior' &&
        CUTAWAY_ROOMS.map((rm) => {
          const active = activeRoomId === rm.id
          return (
            <button
              key={rm.id}
              ref={(el) => {
                roomPinRefs.current[rm.id] = el
              }}
              type="button"
              onClick={() => focusRoom(rm.id)}
              className={`absolute top-0 left-0 z-10 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold backdrop-blur-md transition-colors ${
                active
                  ? 'border-emerald-300 bg-emerald-600 text-white shadow-lg'
                  : 'border-white/25 bg-zinc-950/85 text-zinc-100 hover:border-emerald-400'
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              {rm.label}
            </button>
          )
        })}

      {/* Header Disclosure & Lighting Toggle */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-2">
        <div className="rounded-xl border border-white/15 bg-zinc-950/80 px-3 py-1.5 backdrop-blur-xl">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            {disclosureLabel}
          </div>
          {subtitle && <div className="text-xs font-semibold text-white truncate max-w-[260px]">{subtitle}</div>}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleLighting}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-950/80 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xl hover:border-emerald-400 transition-colors"
          >
            {lighting === 'dusk' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" /> Daylight
              </>
            ) : (
              <>
                <Sunset className="h-3.5 w-3.5 text-amber-400" /> Dusk
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              flightRef.current = {
                cam: new THREE.Vector3(10.5, 8.2, 12.2),
                target: new THREE.Vector3(0, 3.3, 0),
                active: true,
              }
            }}
            aria-label="Reset 3D camera"
            className="inline-flex items-center justify-center rounded-full border border-white/15 bg-zinc-950/80 p-1.5 text-white backdrop-blur-xl hover:border-emerald-400 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom View Mode Switcher */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20">
        <div className="flex items-center gap-1 rounded-2xl border border-white/15 bg-zinc-950/85 p-1 backdrop-blur-xl shadow-2xl">
          {[
            { id: 'exterior' as InspectorViewMode, label: 'Exterior 3D', icon: Building2 },
            { id: 'interior' as InspectorViewMode, label: '3D Cutaway', icon: Layers },
            { id: 'courtyard' as InspectorViewMode, label: 'Street Eye', icon: Eye },
          ].map((tab) => {
            const active = viewMode === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                  active ? 'bg-emerald-600 text-white' : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

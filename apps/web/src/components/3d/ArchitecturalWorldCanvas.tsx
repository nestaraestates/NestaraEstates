'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  ArrowRight,
  Compass,
  Eye,
  Layers,
  MapPin,
  Move,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunset,
  X,
} from 'lucide-react'
import { formatIndianCurrencyShort } from '@/lib/formatPrice'
import { buildParcelGeometryGroup } from './buildingGenerators'
import { createArchitecturalPalette, disposeThreeHierarchy } from './proceduralMaterials'
import {
  DISTRICT_CAMERA_PRESETS,
  detectWebGLSupport,
  prefersReducedMotion,
  type DistrictCameraPresetId,
  type DistrictPropertyNode,
  type LightingMode,
} from './types'

interface ArchitecturalWorldCanvasProps {
  properties: DistrictPropertyNode[]
  lighting?: LightingMode
  onLightingChange?: (mode: LightingMode) => void
  onSelectProperty?: (property: DistrictPropertyNode | null) => void
  externalSelectedId?: string | null
  mode?: 'hero' | 'explorer'
  heightClassName?: string
  showTopControls?: boolean
  showBeacons?: boolean
}

interface ParcelSlot {
  pos: [number, number, number]
  rotY: number
}

const PARCEL_SLOTS: ParcelSlot[] = [
  { pos: [-8.5, 0, -5.5], rotY: 0 },
  { pos: [0, 0, -6.2], rotY: 0 },
  { pos: [8.5, 0, -5.5], rotY: 0 },
  { pos: [-11.0, 0, 3.8], rotY: Math.PI / 2 },
  { pos: [11.0, 0, 3.8], rotY: -Math.PI / 2 },
  { pos: [-8.2, 0, 10.5], rotY: Math.PI },
  { pos: [8.2, 0, 10.5], rotY: Math.PI },
  { pos: [0, 0, 11.2], rotY: Math.PI },
]

export function ArchitecturalWorldCanvas({
  properties,
  lighting: controlledLighting,
  onLightingChange,
  onSelectProperty,
  externalSelectedId,
  mode = 'hero',
  heightClassName = 'h-[78vh] min-h-[540px]',
  showTopControls = true,
  showBeacons = true,
}: ArchitecturalWorldCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const beaconElsRef = useRef<Record<string, HTMLButtonElement | null>>({})

  const [internalLighting, setInternalLighting] = useState<LightingMode>('dusk')
  const lighting = controlledLighting ?? internalLighting

  const [isExploreActive, setIsExploreActive] = useState(mode === 'explorer')
  const [activePreset, setActivePreset] = useState<DistrictCameraPresetId>('overview')
  const [selectedProperty, setSelectedProperty] = useState<DistrictPropertyNode | null>(null)
  const [hoveredPropertyId, setHoveredPropertyId] = useState<string | null>(null)
  const [archetypesById, setArchetypesById] = useState<Record<string, string>>({})
  const [loadProgress, setLoadProgress] = useState(35)
  const [sceneReady, setSceneReady] = useState(false)
  const [webglUnsupported, setWebglUnsupported] = useState(() => !detectWebGLSupport())
  const [reducedMotion] = useState(() => prefersReducedMotion())

  const worldParcels = useMemo(() => properties.slice(0, PARCEL_SLOTS.length), [properties])

  // Camera flight target ref shared with WebGL loop
  const flightGoalRef = useRef<{
    camPos: THREE.Vector3
    targetPos: THREE.Vector3
    active: boolean
  }>({
    camPos: new THREE.Vector3(...DISTRICT_CAMERA_PRESETS[0].position),
    targetPos: new THREE.Vector3(...DISTRICT_CAMERA_PRESETS[0].target),
    active: false,
  })

  const worldMetaRef = useRef<
    Record<
      string,
      {
        worldPos: THREE.Vector3
        beaconPos: THREE.Vector3
        focusCam: THREE.Vector3
      }
    >
  >({})

  const isExploreRef = useRef(isExploreActive)
  const hoveredRef = useRef<string | null>(hoveredPropertyId)
  const selectedRef = useRef<string | null>(selectedProperty?.id ?? null)
  const keysPressedRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    isExploreRef.current = isExploreActive
  }, [isExploreActive])

  useEffect(() => {
    hoveredRef.current = hoveredPropertyId
  }, [hoveredPropertyId])

  useEffect(() => {
    selectedRef.current = selectedProperty?.id ?? null
  }, [selectedProperty])

  // Sync external selection when card list selects a property
  useEffect(() => {
    if (!externalSelectedId) return
    const match = worldParcels.find((p) => p.id === externalSelectedId)
    const meta = worldMetaRef.current[externalSelectedId]
    if (match && meta) {
      setSelectedProperty(match)
      setIsExploreActive(true)
      flightGoalRef.current = {
        camPos: meta.focusCam.clone(),
        targetPos: meta.worldPos.clone().add(new THREE.Vector3(0, 1.8, 0)),
        active: true,
      }
    }
  }, [externalSelectedId, worldParcels])

  const handleToggleLighting = () => {
    const next: LightingMode = lighting === 'dusk' ? 'daylight' : 'dusk'
    setInternalLighting(next)
    onLightingChange?.(next)
  }

  const handlePresetClick = (presetId: DistrictCameraPresetId) => {
    const preset = DISTRICT_CAMERA_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    setActivePreset(presetId)
    setIsExploreActive(true)
    flightGoalRef.current = {
      camPos: new THREE.Vector3(...preset.position),
      targetPos: new THREE.Vector3(...preset.target),
      active: true,
    }
  }

  const handleFocusProperty = (prop: DistrictPropertyNode) => {
    const meta = worldMetaRef.current[prop.id]
    setSelectedProperty(prop)
    onSelectProperty?.(prop)
    setIsExploreActive(true)
    if (meta) {
      flightGoalRef.current = {
        camPos: meta.focusCam.clone(),
        targetPos: meta.worldPos.clone().add(new THREE.Vector3(0, 1.8, 0)),
        active: true,
      }
    }
  }

  const handleClearSelection = () => {
    setSelectedProperty(null)
    onSelectProperty?.(null)
    handlePresetClick('overview')
  }

  // Main Three.js WebGL District Builder & Loop
  useEffect(() => {
    const container = containerRef.current
    const host = canvasHostRef.current
    if (!container || !host || reducedMotion || webglUnsupported) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      })
    } catch {
      const t = window.setTimeout(() => setWebglUnsupported(true), 0)
      return () => window.clearTimeout(t)
    }

    const width = Math.max(host.clientWidth, 1)
    const height = Math.max(host.clientHeight, 1)
    const isMobile = window.innerWidth < 768
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5))
    renderer.setSize(width, height)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = lighting === 'daylight' ? 1.12 : 1.05

    host.innerHTML = ''
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const isDusk = lighting === 'dusk'
    const skyColor = new THREE.Color(isDusk ? '#132234' : '#dbeafe')
    scene.background = skyColor
    scene.fog = new THREE.FogExp2(isDusk ? '#132234' : '#d8e7f7', isDusk ? 0.012 : 0.009)

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.2, 160)
    camera.position.set(...DISTRICT_CAMERA_PRESETS[0].position)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(...DISTRICT_CAMERA_PRESETS[0].target)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.maxPolarAngle = Math.PI / 2 - 0.06
    controls.minPolarAngle = 0.18
    controls.minDistance = 5.5
    controls.maxDistance = 44
    controls.enableZoom = mode === 'explorer' || isExploreRef.current
    controls.enabled = mode === 'explorer' || isExploreRef.current

    // Atmospheric Lighting Rig
    const hemi = new THREE.HemisphereLight(
      isDusk ? '#93c5fd' : '#ffffff',
      isDusk ? '#1e293b' : '#94a3b8',
      isDusk ? 1.35 : 1.45
    )
    scene.add(hemi)

    const sunLight = new THREE.DirectionalLight(
      isDusk ? '#fde68a' : '#fff7ed',
      isDusk ? 1.95 : 2.45
    )
    sunLight.position.set(isDusk ? -22 : 20, isDusk ? 19 : 28, isDusk ? 16 : 18)
    sunLight.castShadow = true
    sunLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048)
    sunLight.shadow.camera.near = 2
    sunLight.shadow.camera.far = 85
    sunLight.shadow.camera.left = -28
    sunLight.shadow.camera.right = 28
    sunLight.shadow.camera.top = 28
    sunLight.shadow.camera.bottom = -28
    sunLight.shadow.bias = -0.0005
    scene.add(sunLight)

    const fillLight = new THREE.DirectionalLight(isDusk ? '#60a5fa' : '#e2e8f0', isDusk ? 0.85 : 0.55)
    fillLight.position.set(18, 12, -16)
    scene.add(fillLight)

    const palette = createArchitecturalPalette(lighting)

    // District Ground Plane & Urban Infrastructure
    const worldGroup = new THREE.Group()
    scene.add(worldGroup)

    const earth = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 140),
      new THREE.MeshStandardMaterial({
        color: isDusk ? '#172332' : '#e2e8f0',
        roughness: 0.92,
      })
    )
    earth.rotation.x = -Math.PI / 2
    earth.position.y = -0.04
    earth.receiveShadow = true
    worldGroup.add(earth)

    // Central Granite Plaza
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(30, 0.16, 26), palette.plazaStone)
    plaza.position.set(0, -0.02, 2.5)
    plaza.receiveShadow = true
    worldGroup.add(plaza)

    // Boulevard Avenues (East-West & North-South)
    const roadNS = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.06, 86), palette.asphalt)
    roadNS.position.set(0, 0.04, 2)
    roadNS.receiveShadow = true
    worldGroup.add(roadNS)

    const roadEW = new THREE.Mesh(new THREE.BoxGeometry(86, 0.06, 4.2), palette.asphalt)
    roadEW.position.set(0, 0.04, 2.8)
    roadEW.receiveShadow = true
    worldGroup.add(roadEW)

    // Central Reflecting Lagoon
    const basinFrame = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.18, 5.2), palette.concrete)
    basinFrame.position.set(0, 0.08, 2.8)
    basinFrame.receiveShadow = true
    worldGroup.add(basinFrame)

    const waterMesh = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.09, 4.4), palette.water)
    waterMesh.position.set(0, 0.15, 2.8)
    worldGroup.add(waterMesh)

    // Central Architectural Sculpture Pavilion
    const sculpRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.11, 14, 42), palette.accentEmissive)
    sculpRing.position.set(0, 1.4, 2.8)
    worldGroup.add(sculpRing)

    // Instanced Context Skyline Silhouettes on outer ring (using illuminated facade glass)
    const contextCoords: [number, number, number, number][] = []
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2
      const radius = 26 + (i % 3) * 5.5
      const h = 4 + ((i * 7) % 10)
      contextCoords.push([Math.cos(angle) * radius, h / 2 - 0.04, Math.sin(angle) * radius, h])
    }
    const ctxGeo = new THREE.BoxGeometry(3.8, 1, 3.8)
    const contextSkyline = new THREE.InstancedMesh(ctxGeo, palette.glass, contextCoords.length)
    contextSkyline.receiveShadow = true
    const dummy = new THREE.Object3D()
    contextCoords.forEach(([x, y, z, h], idx) => {
      dummy.position.set(x, y, z)
      dummy.scale.set(1, h, 1)
      dummy.updateMatrix()
      contextSkyline.setMatrixAt(idx, dummy.matrix)
    })
    worldGroup.add(contextSkyline)

    // Instanced Trees along avenues & plaza border (2 draw calls total)
    const treePositions: [number, number][] = [
      [-5.2, -1.2],
      [5.2, -1.2],
      [-5.2, 6.8],
      [5.2, 6.8],
      [-14.5, -1.8],
      [14.5, -1.8],
      [-14.5, 7.6],
      [14.5, 7.6],
      [-3.5, -9.8],
      [3.5, -9.8],
      [-12.2, 13.5],
      [12.2, 13.5],
    ]
    const trunkGeo = new THREE.CylinderGeometry(0.11, 0.15, 0.95, 8)
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c4033', roughness: 0.9 })
    const canopyGeo = new THREE.DodecahedronGeometry(0.75, 1)
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length)
    const canopies = new THREE.InstancedMesh(canopyGeo, palette.greenery, treePositions.length)
    trunks.castShadow = true
    canopies.castShadow = true
    treePositions.forEach(([tx, tz], idx) => {
      dummy.scale.set(1, 1, 1)
      dummy.position.set(tx, 0.48, tz)
      dummy.updateMatrix()
      trunks.setMatrixAt(idx, dummy.matrix)

      dummy.position.set(tx, 1.38, tz)
      dummy.updateMatrix()
      canopies.setMatrixAt(idx, dummy.matrix)
    })
    worldGroup.add(trunks, canopies)

    // Build Live Supabase Property Parcels
    const nextArchetypes: Record<string, string> = {}
    const newWorldMeta: typeof worldMetaRef.current = {}
    const pickableObjects: THREE.Object3D[] = []
    const selectionRingGeo = new THREE.RingGeometry(2.85, 3.18, 40)
    const selectionRingMat = new THREE.MeshBasicMaterial({
      color: '#10b981',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    })
    const selectionRing = new THREE.Mesh(selectionRingGeo, selectionRingMat)
    selectionRing.rotation.x = -Math.PI / 2
    selectionRing.position.y = 0.09
    selectionRing.visible = false
    worldGroup.add(selectionRing)

    worldParcels.forEach((prop, idx) => {
      const slot = PARCEL_SLOTS[idx]
      const { group, beaconLocalPos, focusOffset, archetypeLabel } = buildParcelGeometryGroup(
        prop,
        palette,
        idx
      )
      group.position.set(...slot.pos)
      group.rotation.y = slot.rotY
      worldGroup.add(group)
      pickableObjects.push(group)

      const worldPos = new THREE.Vector3(...slot.pos)
      const rotatedFocus = focusOffset.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), slot.rotY)
      newWorldMeta[prop.id] = {
        worldPos,
        beaconPos: worldPos.clone().add(beaconLocalPos),
        focusCam: worldPos.clone().add(rotatedFocus),
      }
      nextArchetypes[prop.id] = archetypeLabel
    })

    worldMetaRef.current = newWorldMeta
    const readyTimer = window.setTimeout(() => {
      setArchetypesById(nextArchetypes)
      setLoadProgress(100)
      setSceneReady(true)
    }, 0)

    // Raycaster for 3D Building Selection & Hover Feedback
    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2()
    let downX = 0
    let downY = 0

    const findPropertyFromHit = (obj: THREE.Object3D | null): string | null => {
      let cur: THREE.Object3D | null = obj
      while (cur) {
        if (typeof cur.userData?.propertyId === 'string') return cur.userData.propertyId
        cur = cur.parent
      }
      return null
    }

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX
      downY = e.clientY
      flightGoalRef.current.active = false // user drag yields manual orbit
    }

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY)
      if (moved > 6) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointerNdc, camera)
      const hits = raycaster.intersectObjects(pickableObjects, true)
      if (hits.length > 0) {
        const hitId = findPropertyFromHit(hits[0].object)
        if (hitId) {
          const prop = worldParcels.find((p) => p.id === hitId)
          if (prop) {
            handleFocusProperty(prop)
          }
        }
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const rect = renderer.domElement.getBoundingClientRect()
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointerNdc, camera)
      const hits = raycaster.intersectObjects(pickableObjects, true)
      const hitId = hits.length > 0 ? findPropertyFromHit(hits[0].object) : null
      if (hitId !== hoveredRef.current) {
        setHoveredPropertyId(hitId)
        renderer.domElement.style.cursor = hitId ? 'pointer' : isExploreRef.current ? 'grab' : 'default'
      }
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointerup', onPointerUp)
    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true })

    // WASD / Arrow Street Walk controls when interactive explore is active
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isExploreRef.current) return
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'Escape') {
        setSelectedProperty(null)
        if (mode === 'hero') setIsExploreActive(false)
        return
      }
      const key = e.key.toLowerCase()
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        keysPressedRef.current.add(key)
        flightGoalRef.current.active = false
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.key.toLowerCase())
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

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

    let isVisible = true
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 }
    )
    io.observe(container)

    const onVisChange = () => {
      if (document.hidden) isVisible = false
      else isVisible = true
    }
    document.addEventListener('visibilitychange', onVisChange)

    const projVec = new THREE.Vector3()
    const forward = new THREE.Vector3()
    const right = new THREE.Vector3()
    const clock = new THREE.Clock()
    let rafId = 0

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      if (!isVisible) return

      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.elapsedTime

      // Sync OrbitControls enabled state dynamically
      const interactive = mode === 'explorer' || isExploreRef.current
      controls.enabled = interactive
      controls.enableZoom = interactive

      if (!interactive) {
        // Calm autonomous cinematic orbit glide on landing
        const angle = elapsed * 0.085
        camera.position.x = Math.cos(angle) * 22
        camera.position.z = Math.sin(angle) * 22
        camera.position.y = 13.5 + Math.sin(elapsed * 0.25) * 0.7
        camera.lookAt(0, 1.8, 0)
      } else if (flightGoalRef.current.active) {
        camera.position.lerp(flightGoalRef.current.camPos, Math.min(1, dt * 4.2))
        controls.target.lerp(flightGoalRef.current.targetPos, Math.min(1, dt * 4.5))
        if (camera.position.distanceTo(flightGoalRef.current.camPos) < 0.08) {
          flightGoalRef.current.active = false
        }
      } else if (keysPressedRef.current.size > 0) {
        camera.getWorldDirection(forward)
        forward.y = 0
        forward.normalize()
        right.crossVectors(forward, camera.up).normalize()
        const moveSpeed = 11 * dt
        const delta = new THREE.Vector3()
        if (keysPressedRef.current.has('w') || keysPressedRef.current.has('arrowup')) {
          delta.addScaledVector(forward, moveSpeed)
        }
        if (keysPressedRef.current.has('s') || keysPressedRef.current.has('arrowdown')) {
          delta.addScaledVector(forward, -moveSpeed)
        }
        if (keysPressedRef.current.has('d') || keysPressedRef.current.has('arrowright')) {
          delta.addScaledVector(right, moveSpeed)
        }
        if (keysPressedRef.current.has('a') || keysPressedRef.current.has('arrowleft')) {
          delta.addScaledVector(right, -moveSpeed)
        }
        camera.position.add(delta)
        controls.target.add(delta)
      }

      if (interactive) {
        controls.update()
      }

      // Highlight ring placement on ground beneath selected/hovered building
      const activeId = selectedRef.current || hoveredRef.current
      if (activeId && worldMetaRef.current[activeId]) {
        const meta = worldMetaRef.current[activeId]
        selectionRing.visible = true
        selectionRing.position.set(meta.worldPos.x, 0.09, meta.worldPos.z)
        const pulse = 1 + Math.sin(elapsed * 3.5) * 0.04
        selectionRing.scale.set(pulse, pulse, 1)
      } else {
        selectionRing.visible = false
      }

      sculpRing.rotation.y = elapsed * 0.35

      renderer.render(scene, camera)

      // Update floating 3D-projected HTML property markers directly via DOM transform (0 React rerenders)
      const cWidth = host.clientWidth
      const cHeight = host.clientHeight
      worldParcels.forEach((prop) => {
        const el = beaconElsRef.current[prop.id]
        const meta = worldMetaRef.current[prop.id]
        if (!el || !meta) return
        projVec.copy(meta.beaconPos).project(camera)
        const inFront = projVec.z > -1 && projVec.z < 1
        const sx = (projVec.x * 0.5 + 0.5) * cWidth
        const sy = (-projVec.y * 0.5 + 0.5) * cHeight
        if (!inFront || sx < 20 || sx > cWidth - 20 || sy < 20 || sy > cHeight - 20) {
          el.style.opacity = '0'
          el.style.pointerEvents = 'none'
        } else {
          el.style.opacity = '1'
          el.style.pointerEvents = 'auto'
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`
        }
      })
    }

    animate()

    return () => {
      window.clearTimeout(readyTimer)
      window.cancelAnimationFrame(rafId)
      document.removeEventListener('visibilitychange', onVisChange)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      ro.disconnect()
      io.disconnect()
      controls.dispose()
      palette.dispose()
      disposeThreeHierarchy(scene)
      renderer.dispose()
      host.innerHTML = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lighting, worldParcels, mode])

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-[#09111a] ${heightClassName}`}
    >
      {/* Static / Reduced-Motion Fallback */}
      {(webglUnsupported || reducedMotion) && (
        <div className="relative h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/showcase/aerial-complex.webp"
            alt="Nestara Architectural District Masterplan"
            className="h-full w-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/60" />
          <div className="absolute bottom-6 left-6 right-6 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/25 bg-zinc-950/90 p-4 text-xs font-medium text-white backdrop-blur-xl shadow-2xl">
            <span>
              {reducedMotion
                ? 'Reduced-motion mode active — displaying static architectural view.'
                : 'Interactive 3D WebGL is unavailable on this browser — displaying architectural fallback.'}
            </span>
            <Link href="/buy" className="font-bold text-emerald-400 hover:underline">
              Browse Verified Properties →
            </Link>
          </div>
        </div>
      )}

      {/* Three.js WebGL Viewport */}
      {!webglUnsupported && !reducedMotion && (
        <div ref={canvasHostRef} className="absolute inset-0 h-full w-full" />
      )}

      {/* Real Progressive Engine Indicator while mounting */}
      {!webglUnsupported && !reducedMotion && !sceneReady && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#09111a]/90 text-white backdrop-blur-sm">
          <div className="w-56 space-y-2 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
              Initializing 3D District
            </p>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
            <p className="font-mono text-[11px] text-zinc-400">{loadProgress}%</p>
          </div>
        </div>
      )}

      {/* Floating 3D-Projected Live Supabase Property Beacons */}
      {!webglUnsupported &&
        !reducedMotion &&
        sceneReady &&
        showBeacons &&
        worldParcels.map((prop) => {
          const isSelected = selectedProperty?.id === prop.id
          const isHovered = hoveredPropertyId === prop.id
          return (
            <button
              key={prop.id}
              ref={(el) => {
                beaconElsRef.current[prop.id] = el
              }}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleFocusProperty(prop)
              }}
              className={`absolute top-0 left-0 z-10 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-xl backdrop-blur-md transition-colors ${
                isSelected
                  ? 'border-emerald-300 bg-emerald-600 text-white ring-2 ring-emerald-300/60'
                  : isHovered
                    ? 'border-white bg-zinc-950/95 text-emerald-300'
                    : 'border-white/25 bg-zinc-950/80 text-white hover:border-emerald-400'
              }`}
              style={{ opacity: 0 }}
            >
              {prop.is_verified && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
              <span className="tabular-nums">{formatIndianCurrencyShort(prop.price)}</span>
              <span className="hidden sm:inline text-zinc-300 font-medium">· {prop.city}</span>
            </button>
          )
        })}

      {/* Top Controls Bar: Camera Navigation Presets + Explore Lock + Lighting */}
      {showTopControls && !webglUnsupported && !reducedMotion && (
        <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/15 bg-zinc-950/75 p-1.5 backdrop-blur-xl">
            {DISTRICT_CAMERA_PRESETS.map((preset) => {
              const active = activePreset === preset.id && isExploreActive
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePresetClick(preset.id)}
                  title={preset.description}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'text-zinc-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Compass className="h-3 w-3" />
                  <span className="hidden sm:inline">{preset.label}</span>
                  <span className="sm:hidden">{preset.label.split(' ')[0]}</span>
                </button>
              )
            })}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            {mode === 'hero' && (
              <button
                type="button"
                onClick={() => {
                  const next = !isExploreActive
                  setIsExploreActive(next)
                  if (!next) setSelectedProperty(null)
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold backdrop-blur-xl transition-colors ${
                  isExploreActive
                    ? 'border-emerald-400 bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                    : 'border-white/20 bg-zinc-950/75 text-white hover:border-emerald-400'
                }`}
              >
                <Move className="h-3.5 w-3.5" />
                {isExploreActive ? 'Exploring 3D (Esc to Exit)' : 'Enter 3D World'}
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleLighting}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-950/75 px-3.5 py-1.5 text-xs font-bold text-zinc-100 backdrop-blur-xl hover:border-emerald-400 transition-colors"
            >
              {lighting === 'dusk' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Daylight</span>
                </>
              ) : (
                <>
                  <Sunset className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Dusk Lights</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Contextual 3D Selected Building Property Panel */}
      {selectedProperty && (
        <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-[370px] z-30 rounded-2xl border border-white/20 bg-zinc-950/90 p-4 text-white shadow-2xl backdrop-blur-xl">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                <Sparkles className="h-3 w-3" />
                {archetypesById[selectedProperty.id] || '3D Building Study'}
              </div>
              <h3 className="mt-1 truncate text-base font-extrabold text-white">
                {selectedProperty.title}
              </h3>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-300 truncate">
                <MapPin className="h-3 w-3 text-emerald-400 shrink-0" />
                {selectedProperty.location.includes('|')
                  ? selectedProperty.location.split('|')[1].trim()
                  : selectedProperty.location}
                , {selectedProperty.city}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearSelection}
              aria-label="Close building details and return to district"
              className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-zinc-300 hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-3">
            {selectedProperty.imageUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={selectedProperty.imageUrl}
                alt={selectedProperty.title}
                className="h-16 w-20 shrink-0 rounded-xl object-cover border border-white/15"
              />
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-lg font-black text-emerald-400 tabular-nums">
                  {formatIndianCurrencyShort(selectedProperty.price)}
                </span>
                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase">
                  {selectedProperty.purpose}
                </span>
              </div>
              <div className="text-xs text-zinc-300 flex flex-wrap gap-x-2.5 gap-y-0.5">
                {selectedProperty.bhk ? <span>{selectedProperty.bhk} BHK</span> : null}
                {selectedProperty.area_sqft ? <span>{selectedProperty.area_sqft} sq.ft</span> : null}
                {selectedProperty.is_verified && (
                  <span className="inline-flex items-center gap-0.5 text-emerald-400 font-semibold">
                    <ShieldCheck className="h-3 w-3" /> Verified
                  </span>
                )}
              </div>
            </div>
          </div>

          <p className="mt-2.5 text-[10px] text-zinc-400 leading-snug">
            Representative 3D architectural parcel linked to real verified listing data.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              href={`/property/${selectedProperty.id}#spatial-inspector`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 transition-colors"
            >
              <Layers className="h-3.5 w-3.5" /> 3D Spatial Study
            </Link>
            <Link
              href={`/property/${selectedProperty.id}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors"
            >
              <Eye className="h-3.5 w-3.5" /> Full Details <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}

      {/* Subtle Interactive Hint Bar when Explore is Active */}
      {isExploreActive && !selectedProperty && !webglUnsupported && !reducedMotion && sceneReady && (
        <div className="pointer-events-none absolute bottom-4 left-4 z-20 hidden sm:flex items-center gap-3 rounded-full border border-white/15 bg-zinc-950/80 px-4 py-2 text-[11px] font-medium text-zinc-300 backdrop-blur-xl">
          <span>Drag to orbit · Scroll to zoom · WASD to walk · Click any building to inspect</span>
          <button
            type="button"
            onClick={() => handlePresetClick('overview')}
            className="pointer-events-auto inline-flex items-center gap-1 text-emerald-400 font-bold hover:text-emerald-300"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      )}
    </div>
  )
}

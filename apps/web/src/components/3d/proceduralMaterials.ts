import * as THREE from 'three'
import type { LightingMode } from './types'

export interface ArchitecturalMaterialPalette {
  glass: THREE.MeshPhysicalMaterial
  darkMullion: THREE.MeshStandardMaterial
  limestone: THREE.MeshStandardMaterial
  concrete: THREE.MeshStandardMaterial
  timber: THREE.MeshStandardMaterial
  plazaStone: THREE.MeshStandardMaterial
  asphalt: THREE.MeshStandardMaterial
  water: THREE.MeshPhysicalMaterial
  greenery: THREE.MeshStandardMaterial
  accentEmissive: THREE.MeshStandardMaterial
  warmInteriorGlow: THREE.MeshStandardMaterial
  dispose: () => void
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  return [canvas, ctx]
}

function createWindowFacadeTexture(lighting: LightingMode): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512)
  const isDusk = lighting === 'dusk'

  // Structural dark mullion base
  ctx.fillStyle = isDusk ? '#121a22' : '#26323d'
  ctx.fillRect(0, 0, 512, 512)

  const cols = 8
  const rows = 8
  const cellW = 512 / cols
  const cellH = 512 / rows
  const padX = 7
  const padY = 8

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const seed = ((r * 13 + c * 7) % 11) / 11
      const x = c * cellW + padX
      const y = r * cellH + padY
      const w = cellW - padX * 2
      const h = cellH - padY * 2

      if (isDusk) {
        if (seed > 0.36) {
          const grad = ctx.createLinearGradient(x, y, x, y + h)
          grad.addColorStop(0, seed > 0.72 ? '#fde68a' : '#fef3c7')
          grad.addColorStop(1, seed > 0.72 ? '#d97706' : '#92400e')
          ctx.fillStyle = grad
        } else {
          ctx.fillStyle = '#172330'
        }
      } else {
        const grad = ctx.createLinearGradient(x, y, x + w, y + h)
        grad.addColorStop(0, seed > 0.5 ? '#bae6fd' : '#e0f2fe')
        grad.addColorStop(1, '#38bdf8')
        ctx.fillStyle = grad
      }

      ctx.fillRect(x, y, w, h)

      // Subtle inner floor slab shadow line
      ctx.fillStyle = isDusk ? 'rgba(6,11,16,0.35)' : 'rgba(15,23,42,0.18)'
      ctx.fillRect(x, y, w, 4)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createStoneTexture(baseHex: string, grainHex: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256)
  ctx.fillStyle = baseHex
  ctx.fillRect(0, 0, 256, 256)

  ctx.strokeStyle = grainHex
  ctx.lineWidth = 1
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(256, y)
    ctx.stroke()
  }
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, 256)
    ctx.stroke()
  }

  // Fine mineral noise
  for (let i = 0; i < 650; i++) {
    const px = (i * 73) % 256
    const py = (i * 139) % 256
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.035)'
    ctx.fillRect(px, py, 2, 2)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createTimberTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256)
  ctx.fillStyle = '#7c5032'
  ctx.fillRect(0, 0, 256, 256)

  for (let x = 0; x < 256; x += 12) {
    ctx.fillStyle = x % 24 === 0 ? '#684126' : '#8d5d3b'
    ctx.fillRect(x, 0, 10, 256)
    ctx.fillStyle = '#2d1a0d'
    ctx.fillRect(x + 10, 0, 2, 256)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createRoadTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256)
  ctx.fillStyle = '#1f242c'
  ctx.fillRect(0, 0, 256, 256)

  for (let i = 0; i < 900; i++) {
    const px = (i * 97) % 256
    const py = (i * 53) % 256
    ctx.fillStyle = 'rgba(255,255,255,0.025)'
    ctx.fillRect(px, py, 2, 2)
  }

  // Crisp centerline dashes
  ctx.fillStyle = 'rgba(226, 232, 240, 0.35)'
  for (let y = 16; y < 256; y += 64) {
    ctx.fillRect(125, y, 6, 32)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createArchitecturalPalette(lighting: LightingMode): ArchitecturalMaterialPalette {
  const isDusk = lighting === 'dusk'
  const facadeTex = createWindowFacadeTexture(lighting)
  const limestoneTex = createStoneTexture(isDusk ? '#d8e0ea' : '#f1f5f9', 'rgba(15,23,42,0.14)')
  const plazaTex = createStoneTexture(isDusk ? '#465466' : '#e2e8f0', 'rgba(15,23,42,0.16)')
  plazaTex.repeat.set(10, 10)
  const timberTex = createTimberTexture()
  const roadTex = createRoadTexture()
  roadTex.repeat.set(1, 6)

  const glass = new THREE.MeshPhysicalMaterial({
    map: facadeTex,
    emissive: isDusk ? new THREE.Color('#f59e0b') : new THREE.Color('#0ea5e9'),
    emissiveMap: facadeTex,
    emissiveIntensity: isDusk ? 0.55 : 0.14,
    roughness: 0.16,
    metalness: 0.25,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    reflectivity: 0.95,
  })

  const darkMullion = new THREE.MeshStandardMaterial({
    color: isDusk ? '#182028' : '#27313c',
    roughness: 0.45,
    metalness: 0.65,
  })

  const limestone = new THREE.MeshStandardMaterial({
    map: limestoneTex,
    roughness: 0.72,
    metalness: 0.05,
  })

  const concrete = new THREE.MeshStandardMaterial({
    color: isDusk ? '#94a3b8' : '#e2e8f0',
    roughness: 0.75,
    metalness: 0.08,
  })

  const timber = new THREE.MeshStandardMaterial({
    map: timberTex,
    roughness: 0.62,
    metalness: 0.04,
  })

  const plazaStone = new THREE.MeshStandardMaterial({
    map: plazaTex,
    roughness: 0.82,
    metalness: 0.05,
  })

  const asphalt = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.88,
    metalness: 0.05,
  })

  const water = new THREE.MeshPhysicalMaterial({
    color: isDusk ? '#0a2a38' : '#0e5a6f',
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.92,
  })

  const greenery = new THREE.MeshStandardMaterial({
    color: isDusk ? '#2d6a4f' : '#3a8260',
    roughness: 0.82,
    metalness: 0.02,
  })

  const accentEmissive = new THREE.MeshStandardMaterial({
    color: '#10b981',
    emissive: '#10b981',
    emissiveIntensity: isDusk ? 1.4 : 0.7,
    roughness: 0.25,
  })

  const warmInteriorGlow = new THREE.MeshStandardMaterial({
    color: '#fef3c7',
    emissive: '#fbbf24',
    emissiveIntensity: isDusk ? 0.95 : 0.35,
    roughness: 0.35,
  })

  const textures = [facadeTex, limestoneTex, plazaTex, timberTex, roadTex]
  const materials = [
    glass,
    darkMullion,
    limestone,
    concrete,
    timber,
    plazaStone,
    asphalt,
    water,
    greenery,
    accentEmissive,
    warmInteriorGlow,
  ]

  return {
    glass,
    darkMullion,
    limestone,
    concrete,
    timber,
    plazaStone,
    asphalt,
    water,
    greenery,
    accentEmissive,
    warmInteriorGlow,
    dispose: () => {
      textures.forEach((t) => t.dispose())
      materials.forEach((m) => m.dispose())
    },
  }
}

export function disposeThreeHierarchy(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (mesh.geometry) {
      mesh.geometry.dispose()
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      mats.forEach((mat) => {
        Object.values(mat).forEach((val) => {
          if (val && typeof val === 'object' && 'isTexture' in val && val.isTexture) {
            ;(val as THREE.Texture).dispose()
          }
        })
        mat.dispose()
      })
    }
  })
}

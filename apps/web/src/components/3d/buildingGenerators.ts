import * as THREE from 'three'
import type { ArchitecturalMaterialPalette } from './proceduralMaterials'
import type { DistrictPropertyNode } from './types'

export interface GeneratedParcelResult {
  group: THREE.Group
  beaconLocalPos: THREE.Vector3
  focusOffset: THREE.Vector3
  archetypeLabel: string
}

/**
 * Generates an architectural 3D massing assembly representing a real Supabase listing.
 * Always represents architectural scale based on actual property type/area/BHK without
 * fabricating verified CAD blueprints (honors Rule #8).
 */
export function buildParcelGeometryGroup(
  property: DistrictPropertyNode,
  palette: ArchitecturalMaterialPalette,
  slotIndex: number
): GeneratedParcelResult {
  const group = new THREE.Group()
  group.userData = { propertyId: property.id }

  const rawType = (property.property_type || '').toUpperCase()
  const titleLower = property.title.toLowerCase()
  const area = property.area_sqft || 1500
  const bhk = property.bhk || 3

  const isCommercial =
    rawType.includes('COMMERCIAL') ||
    rawType.includes('OFFICE') ||
    rawType.includes('SHOP') ||
    titleLower.includes('office') ||
    titleLower.includes('commercial') ||
    titleLower.includes('showroom')

  const isPlot = rawType.includes('PLOT') || rawType.includes('LAND') || titleLower.includes('plot')
  const isVilla =
    !isCommercial &&
    !isPlot &&
    (rawType.includes('VILLA') ||
      rawType.includes('INDEPENDENT') ||
      rawType.includes('HOUSE') ||
      titleLower.includes('villa') ||
      titleLower.includes('bungalow'))

  // Parcel manicured base plinth + landscaped perimeter curb
  const baseGeo = new THREE.BoxGeometry(5.2, 0.24, 5.2)
  const baseMesh = new THREE.Mesh(baseGeo, palette.plazaStone)
  baseMesh.position.y = 0.12
  baseMesh.receiveShadow = true
  baseMesh.castShadow = true
  group.add(baseMesh)

  // Glowing parcel verification rim around plinth
  const rimGeo = new THREE.BoxGeometry(5.26, 0.05, 5.26)
  const rimMat = property.is_verified ? palette.accentEmissive : palette.darkMullion
  const rimMesh = new THREE.Mesh(rimGeo, rimMat)
  rimMesh.position.y = 0.25
  group.add(rimMesh)

  let peakY = 4.5
  let archetypeLabel = 'Representative High-Rise Study'

  if (isPlot) {
    archetypeLabel = 'Representative Surveyed Plot'
    const plotSurface = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 4.4), palette.greenery)
    plotSurface.position.y = 0.28
    plotSurface.receiveShadow = true
    group.add(plotSurface)

    // Architectural boundary bollards + setback outline
    const bollardGeo = new THREE.BoxGeometry(0.18, 0.9, 0.18)
    const corners: [number, number][] = [
      [-2.05, -2.05],
      [2.05, -2.05],
      [-2.05, 2.05],
      [2.05, 2.05],
    ]
    corners.forEach(([cx, cz]) => {
      const post = new THREE.Mesh(bollardGeo, palette.darkMullion)
      post.position.set(cx, 0.65, cz)
      post.castShadow = true
      group.add(post)

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), palette.accentEmissive)
      cap.position.set(cx, 1.12, cz)
      group.add(cap)
    })

    // Subtle glass pavilion kiosk on plot center
    const pavilion = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.85, 1.4), palette.timber)
    pavilion.position.set(0, 0.72, -0.3)
    pavilion.castShadow = true
    group.add(pavilion)
    peakY = 1.8
  } else if (isVilla) {
    archetypeLabel = 'Representative Cantilevered Villa'

    // Lap pool deck in front courtyard
    const pool = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.25), palette.water)
    pool.position.set(-0.7, 0.27, 1.6)
    group.add(pool)

    // Ground double-height pavilion volume
    const gWidth = 3.9
    const gDepth = 2.6
    const groundVol = new THREE.Mesh(new THREE.BoxGeometry(gWidth, 1.65, gDepth), palette.limestone)
    groundVol.position.set(0, 1.06, -0.45)
    groundVol.castShadow = true
    groundVol.receiveShadow = true
    group.add(groundVol)

    // Glazed curtain wall facing front terrace
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.42, 0.12), palette.glass)
    frontGlass.position.set(0, 1.04, 0.86)
    group.add(frontGlass)

    // Warm cantilevered upper timber wing
    const upperShift = slotIndex % 2 === 0 ? 0.35 : -0.35
    const upperVol = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.45, 2.5), palette.timber)
    upperVol.position.set(upperShift, 2.65, -0.15)
    upperVol.castShadow = true
    upperVol.receiveShadow = true
    group.add(upperVol)

    // Roof overhang slab + recessed clerestory glow
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.16, 2.9), palette.concrete)
    roofSlab.position.set(upperShift, 3.45, -0.1)
    roofSlab.castShadow = true
    group.add(roofSlab)

    const balconyRail = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.36, 0.06), palette.glass)
    balconyRail.position.set(upperShift, 2.08, 1.15)
    group.add(balconyRail)

    peakY = 4.1
  } else if (isCommercial) {
    archetypeLabel = 'Representative Commercial Atrium Tower'
    const floors = Math.max(5, Math.min(11, Math.round(area / 450)))
    const height = floors * 0.95

    // Atrium base lobby podium
    const podium = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.4, 4.0), palette.darkMullion)
    podium.position.y = 0.94
    podium.castShadow = true
    podium.receiveShadow = true
    group.add(podium)

    // Main glazed commercial tower core
    const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, height, 3.0), palette.glass)
    tower.position.y = 1.64 + height / 2
    tower.castShadow = true
    tower.receiveShadow = true
    group.add(tower)

    // Horizontal aluminum fins every floor for crisp architectural parallax
    const finGeo = new THREE.BoxGeometry(3.36, 0.08, 3.16)
    for (let f = 1; f <= floors; f++) {
      const fin = new THREE.Mesh(finGeo, palette.darkMullion)
      fin.position.y = 1.64 + f * 0.95
      group.add(fin)
    }

    // Crown parapet beacon strip
    const crown = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.25, 3.1), palette.limestone)
    crown.position.y = 1.64 + height + 0.12
    crown.castShadow = true
    group.add(crown)

    peakY = 1.9 + height
  } else {
    archetypeLabel = 'Representative Residential Residence'
    const floors = Math.max(3, Math.min(9, bhk + Math.round(area / 750)))
    const height = floors * 0.85

    // Limestone podium
    const podium = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.1, 3.8), palette.limestone)
    podium.position.y = 0.78
    podium.castShadow = true
    podium.receiveShadow = true
    group.add(podium)

    // Residential stepped massing + timber accent pier
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.1, height, 2.8), palette.glass)
    body.position.set(-0.15, 1.32 + height / 2, 0)
    body.castShadow = true
    body.receiveShadow = true
    group.add(body)

    const coreFin = new THREE.Mesh(new THREE.BoxGeometry(0.95, height + 0.65, 3.05), palette.timber)
    coreFin.position.set(1.25, 1.32 + (height + 0.65) / 2, 0)
    coreFin.castShadow = true
    group.add(coreFin)

    // Cantilevered terrace slabs
    const slabGeo = new THREE.BoxGeometry(3.45, 0.11, 3.25)
    for (let f = 1; f <= floors; f++) {
      const slab = new THREE.Mesh(slabGeo, palette.concrete)
      slab.position.set(-0.1, 1.32 + f * 0.85, 0)
      slab.castShadow = true
      group.add(slab)
    }

    peakY = 2.0 + height
  }

  // Assign propertyId on every child mesh so Three.js Raycaster picks cleanly on any surface
  group.traverse((child) => {
    child.userData.propertyId = property.id
  })

  return {
    group,
    beaconLocalPos: new THREE.Vector3(0, peakY + 0.75, 0),
    focusOffset: new THREE.Vector3(6.8, Math.max(4.4, peakY * 0.78), 8.2),
    archetypeLabel,
  }
}

export type LightingMode = 'dusk' | 'daylight'

export interface DistrictPropertyNode {
  id: string
  title: string
  price: number
  location: string
  city: string
  bhk: number | null
  bathrooms: number | null
  area_sqft: number | null
  is_verified: boolean
  purpose: 'BUY' | 'RENT'
  property_type?: string | null
  imageUrl?: string
}

export type DistrictCameraPresetId = 'overview' | 'promenade' | 'waterfront' | 'skyline'

export interface DistrictCameraPreset {
  id: DistrictCameraPresetId
  label: string
  description: string
  position: [number, number, number]
  target: [number, number, number]
}

export const DISTRICT_CAMERA_PRESETS: DistrictCameraPreset[] = [
  {
    id: 'overview',
    label: 'Master District',
    description: 'Panoramic view of verified parcels & plazas',
    position: [20, 14.5, 23],
    target: [0, 1.5, 0],
  },
  {
    id: 'promenade',
    label: 'Street Walk',
    description: 'Human-eye avenue perspective (WASD enabled)',
    position: [0, 2.6, 17.5],
    target: [0, 2.2, -3],
  },
  {
    id: 'waterfront',
    label: 'Waterfront Villas',
    description: 'Low-rise luxury villas along reflecting basin',
    position: [-14, 5.2, 11.5],
    target: [-3.5, 1.4, -1.5],
  },
  {
    id: 'skyline',
    label: 'Tower Crown',
    description: 'High-rise glazing & upper deck axis',
    position: [15.5, 11.5, -14.5],
    target: [2, 4.5, -2],
  },
]

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

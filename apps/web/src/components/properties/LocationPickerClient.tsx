'use client'

import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { LocateFixed } from 'lucide-react'

function RecenterMap({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap()
  useEffect(() => {
    map.invalidateSize()
    map.flyTo([lat, lng], 14)
  }, [lat, lng, map])
  return null
}

function MapTileRefresher() {
  const map = useMap()
  useEffect(() => {
    const t1 = setTimeout(() => map.invalidateSize(), 150)
    const t2 = setTimeout(() => map.invalidateSize(), 600)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [map])
  return null
}

function MapEvents({
  setPosition,
  onLocationSelect,
}: {
  setPosition: (pos: [number, number]) => void
  onLocationSelect: (lat: number, lng: number) => void
}) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng])
      onLocationSelect(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

export default function LocationPickerClient({
  onLocationSelect,
}: {
  onLocationSelect: (lat: number, lng: number) => void
}) {
  // Default center set to Bengaluru, Karnataka
  const [position, setPosition] = useState<[number, number]>([12.9716, 77.5946])
  const [isLocating, setIsLocating] = useState(false)

  useEffect(() => {
    delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    })
  }, [])

  const detectLocation = (e?: React.MouseEvent) => {
    if (e) e.preventDefault()

    if (!window.isSecureContext) {
      alert('Browser security blocks location detection on non-HTTPS connections. Please drag the pin manually.')
      return
    }

    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.')
      return
    }

    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setPosition([latitude, longitude])
        onLocationSelect(latitude, longitude)
        setIsLocating(false)
      },
      (err) => {
        console.error('Location detection failed:', err)
        setIsLocating(false)
        let msg = 'Could not detect location. Please ensure location permissions are granted.'
        if (err.code === 1) msg = 'Location permission was denied.'
        if (err.code === 2) msg = 'Location information is unavailable right now.'
        if (err.code === 3) msg = 'The request to get user location timed out.'
        alert(msg)
      },
      { enableHighAccuracy: true, timeout: 5000 }
    )
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        onClick={detectLocation}
        disabled={isLocating}
        className="w-full sm:w-auto rounded-xl"
      >
        <LocateFixed className={`mr-2 h-4 w-4 text-brand-600 ${isLocating ? 'animate-pulse' : ''}`} />
        {isLocating ? 'Detecting...' : 'Detect My Location'}
      </Button>
      <div className="relative h-[300px] w-full rounded-xl overflow-hidden z-0 border border-surface-200 bg-surface-100 dark:border-surface-800 dark:bg-surface-900">
        <MapContainer center={position} zoom={12} scrollWheelZoom={true} className="h-full w-full relative z-0">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={position} />
          <MapTileRefresher />
          <MapEvents setPosition={setPosition} onLocationSelect={onLocationSelect} />
          <RecenterMap lat={position[0]} lng={position[1]} />
        </MapContainer>
      </div>
    </div>
  )
}

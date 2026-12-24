'use client'

import { useState, useEffect, useCallback } from 'react'
import { X, ChevronLeft, ChevronRight, Expand, Images, Layers, Video } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface MediaItem {
  url: string
  is_featured?: boolean
  media_type?: string
}

interface PropertyGalleryProps {
  media: MediaItem[]
  defaultImage: string
  floorplans?: MediaItem[]
  videos?: MediaItem[]
}

export function PropertyGallery({
  media,
  defaultImage,
  floorplans = [],
  videos = [],
}: PropertyGalleryProps) {
  const images = media && media.length > 0 ? media.map((m) => m.url) : [defaultImage]
  const [activeAssetTab, setActiveAssetTab] = useState<'photos' | 'floorplan' | 'video'>('photos')
  const [isOpen, setIsOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [startX, setStartX] = useState<number | null>(null)
  const [endX, setEndX] = useState<number | null>(null)

  const activeImages =
    activeAssetTab === 'floorplan' && floorplans.length > 0
      ? floorplans.map((f) => f.url)
      : images

  const openLightbox = (index: number) => {
    setCurrentIndex(index)
    setIsOpen(true)
  }

  const closeLightbox = useCallback(() => setIsOpen(false), [])

  const nextImage = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % activeImages.length)
  }, [activeImages.length])

  const prevImage = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + activeImages.length) % activeImages.length)
  }, [activeImages.length])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowRight') nextImage()
      if (e.key === 'ArrowLeft') prevImage()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, closeLightbox, nextImage, prevImage])

  const handlePointerDown = (e: React.PointerEvent) => {
    setStartX(e.clientX)
    setEndX(null)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (startX !== null) {
      setEndX(e.clientX)
    }
  }

  const handlePointerUp = () => {
    if (startX === null || endX === null) {
      setStartX(null)
      return
    }
    const distance = startX - endX
    if (distance > 50) nextImage()
    if (distance < -50) prevImage()
    setStartX(null)
    setEndX(null)
  }

  const hasExtraTabs = floorplans.length > 0 || videos.length > 0

  return (
    <>
      <div className="mb-10 space-y-3">
        {/* Show real media asset switcher only when FLOORPLAN or VIDEO assets actually exist */}
        {hasExtraTabs && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveAssetTab('photos')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                activeAssetTab === 'photos'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 text-surface-700 dark:text-surface-300 hover:border-brand-300'
              }`}
            >
              <Images className="h-3.5 w-3.5" />
              Photos ({images.length})
            </button>

            {floorplans.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveAssetTab('floorplan')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  activeAssetTab === 'floorplan'
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 text-surface-700 dark:text-surface-300 hover:border-brand-300'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Floorplan ({floorplans.length})
              </button>
            )}

            {videos.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveAssetTab('video')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  activeAssetTab === 'video'
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 text-surface-700 dark:text-surface-300 hover:border-brand-300'
                }`}
              >
                <Video className="h-3.5 w-3.5" />
                Video ({videos.length})
              </button>
            )}
          </div>
        )}

        {activeAssetTab === 'video' && videos.length > 0 ? (
          <div className="rounded-2xl overflow-hidden border border-surface-200/80 dark:border-surface-800 bg-black arch-elevation-2 h-[380px] md:h-[500px] flex items-center justify-center">
            <video
              src={videos[0].url}
              controls
              playsInline
              className="h-full w-full object-contain"
            />
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-4 h-[360px] ${
              activeImages.length === 2
                ? 'md:grid-cols-5 md:grid-rows-1 md:h-[440px]'
                : 'md:grid-cols-4 md:grid-rows-2 md:h-[480px]'
            }`}
          >
            {/* Main Showcase Frame */}
            <div
              className={`h-full min-h-0 rounded-2xl overflow-hidden relative group cursor-pointer border border-surface-200/80 dark:border-surface-800 bg-surface-100 dark:bg-surface-800 arch-elevation-2 ${
                activeImages.length === 2
                  ? 'md:col-span-3'
                  : activeImages.length > 2
                    ? 'md:col-span-3 md:row-span-2'
                    : 'md:col-span-4 md:row-span-2'
              }`}
              onClick={() => openLightbox(0)}
            >
              <img
                src={activeImages[0]}
                alt={activeAssetTab === 'floorplan' ? 'Property floorplan' : 'Main property view'}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent" />
              <div className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                <Expand className="h-3.5 w-3.5 text-brand-400" />
                View Fullscreen ({activeImages.length})
              </div>
            </div>

            {/* Secondary Preview(s) - Balanced 2-photo split or 3+ stacked */}
            {activeImages.length === 2 && (
              <div
                className="hidden md:block md:col-span-2 h-full min-h-0 rounded-2xl overflow-hidden relative group cursor-pointer border border-surface-200/80 dark:border-surface-800 bg-surface-100 dark:bg-surface-800 arch-elevation-1"
                onClick={() => openLightbox(1)}
              >
                <img
                  src={activeImages[1]}
                  alt="Property view 2"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
              </div>
            )}

            {activeImages.length > 2 && (
              <>
                <div
                  className="hidden md:block h-full min-h-0 rounded-2xl overflow-hidden relative group cursor-pointer border border-surface-200/80 dark:border-surface-800 bg-surface-100 dark:bg-surface-800 arch-elevation-1"
                  onClick={() => openLightbox(1)}
                >
                  <img
                    src={activeImages[1]}
                    alt="Property view 2"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>

                <div
                  className="hidden md:block h-full min-h-0 rounded-2xl overflow-hidden relative group cursor-pointer border border-surface-200/80 dark:border-surface-800 bg-surface-100 dark:bg-surface-800 arch-elevation-1"
                  onClick={() => openLightbox(2)}
                >
                  {activeImages.length > 3 && (
                    <div className="absolute inset-0 bg-black/55 z-10 flex items-center justify-center transition-colors group-hover:bg-black/65 backdrop-blur-[1px]">
                      <span className="text-white font-bold text-base tracking-tight">
                        +{activeImages.length - 3} More Photos
                      </span>
                    </div>
                  )}
                  <img
                    src={activeImages[2]}
                    alt="Property view 3"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 text-white hover:bg-white/20 z-50 rounded-full"
            onClick={closeLightbox}
          >
            <X className="h-6 w-6" />
          </Button>

          {activeImages.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 rounded-full"
                onClick={prevImage}
              >
                <ChevronLeft className="h-10 w-10" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 rounded-full"
                onClick={nextImage}
              >
                <ChevronRight className="h-10 w-10" />
              </Button>
            </>
          )}

          <div
            className="w-full max-w-5xl px-4 flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <img
              src={activeImages[currentIndex]}
              alt={`Property asset ${currentIndex + 1}`}
              className="max-h-[85vh] max-w-full object-contain pointer-events-none rounded-lg"
              draggable="false"
            />
          </div>

          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-black/60 px-4 py-1.5 text-white/90 text-xs font-bold backdrop-blur-md">
            {currentIndex + 1} / {activeImages.length}
          </div>
        </div>
      )}
    </>
  )
}

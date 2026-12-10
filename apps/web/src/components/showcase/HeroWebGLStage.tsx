'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { LightingMode } from './PhotorealTowerExplorer'

interface HeroWebGLStageProps {
  lighting: LightingMode
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FRAGMENT_SHADER = `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uDaylight;
  uniform vec2 uPointer;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;

    // Subtle waterfront reflection ripple along bottom 22% of frame
    float waterMask = smoothstep(0.24, 0.04, uv.y);
    float ripple = sin(uv.y * 85.0 - uTime * 1.4) * 0.0018
                 + cos(uv.x * 42.0 + uTime * 0.9) * 0.0012;
    uv.x += ripple * waterMask;

    // Subtle architectural parallax offset on depth
    uv += uPointer * 0.012 * (1.0 - waterMask * 0.5);
    uv = clamp(uv, 0.002, 0.998);

    vec4 tex = texture2D(uTexture, uv);
    vec3 color = tex.rgb;

    // Controlled dusk vs daylight architectural exposure & temperature
    vec3 daylightGrade = color * vec3(1.22, 1.24, 1.28) + vec3(0.03, 0.04, 0.05);
    vec3 duskGrade = color * vec3(0.95, 0.97, 1.02);
    color = mix(duskGrade, daylightGrade, uDaylight);

    // Subtle cursor-linked key-light sheen
    float dist = distance(vUv, vec2(0.5 + uPointer.x * 0.25, 0.55 - uPointer.y * 0.2));
    float keyGlow = smoothstep(0.58, 0.0, dist) * 0.08;
    color += vec3(0.08, 0.22, 0.17) * keyGlow;

    gl_FragColor = vec4(color, 1.0);
  }
`

/**
 * Lazy-loaded Three.js architectural hero canvas.
 * Renders depth-graded architectural imagery with interactive camera glide,
 * subtle waterfront shimmer, sparse 3D light motes, and offscreen frame-rate pausing.
 */
export function HeroWebGLStage({ lighting }: HeroWebGLStageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const lightingRef = useRef<LightingMode>(lighting)

  useEffect(() => {
    lightingRef.current = lighting
  }, [lighting])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(container.clientWidth, Math.max(container.clientHeight, 1))
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    )
    camera.position.set(0, 0, 8.2)

    const loader = new THREE.TextureLoader()
    const texture = loader.load('/showcase/hero-estate.webp')
    texture.colorSpace = THREE.SRGBColorSpace
    texture.minFilter = THREE.LinearFilter

    const uniforms = {
      uTexture: { value: texture },
      uTime: { value: 0 },
      uDaylight: { value: lightingRef.current === 'daylight' ? 1 : 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }

    // Aspect-matched backdrop plane oversized slightly to absorb parallax/camera movement cleanly
    const planeGeo = new THREE.PlaneGeometry(16, 9, 1, 1)
    const planeMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
    })
    const planeMesh = new THREE.Mesh(planeGeo, planeMat)
    planeMesh.position.z = -1.6
    scene.add(planeMesh)

    // Subtle 3D architectural light motes in foreground depth
    const moteCount = 42
    const motePositions = new Float32Array(moteCount * 3)
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 14
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 6.5
      motePositions[i * 3 + 2] = Math.random() * 2.5 - 0.5
    }
    const moteGeo = new THREE.BufferGeometry()
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3))
    const moteMat = new THREE.PointsMaterial({
      color: '#a7f3d0',
      size: 0.045,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
    const motes = new THREE.Points(moteGeo, moteMat)
    scene.add(motes)

    let targetX = 0
    let targetY = 0
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      targetX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2
      targetY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const updateSize = () => {
      if (!container) return
      const w = container.clientWidth
      const h = Math.max(container.clientHeight, 1)
      const aspect = w / h
      camera.aspect = aspect
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      // Keep 16:9 plane covering viewport on both ultrawide and portrait screens
      const planeAspect = 16 / 9
      const scale = aspect > planeAspect ? aspect / planeAspect : 1.08
      planeMesh.scale.set(scale * 1.06, scale * 1.06, 1)
    }
    updateSize()
    window.addEventListener('resize', updateSize)

    // Pause WebGL loop cleanly when hero is scrolled out of view
    let isVisible = true
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 }
    )
    observer.observe(container)

    let animId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      animId = requestAnimationFrame(animate)
      if (!isVisible) return

      const elapsed = clock.getElapsedTime()
      uniforms.uTime.value = elapsed
      uniforms.uDaylight.value = THREE.MathUtils.lerp(
        uniforms.uDaylight.value,
        lightingRef.current === 'daylight' ? 1 : 0,
        0.06
      )

      // Smooth interactive camera movement + gentle breathing sway
      const desiredX = targetX * 0.38 + Math.sin(elapsed * 0.28) * 0.08
      const desiredY = -targetY * 0.22 + Math.cos(elapsed * 0.22) * 0.05
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredX, 0.05)
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredY, 0.05)
      camera.lookAt(0, 0, -1.6)

      uniforms.uPointer.value.x = THREE.MathUtils.lerp(uniforms.uPointer.value.x, targetX, 0.06)
      uniforms.uPointer.value.y = THREE.MathUtils.lerp(uniforms.uPointer.value.y, targetY, 0.06)

      motes.rotation.y = elapsed * 0.025
      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(animId)
      observer.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', updateSize)
      planeGeo.dispose()
      planeMat.dispose()
      texture.dispose()
      moteGeo.dispose()
      moteMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  )
}

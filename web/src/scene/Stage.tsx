import { Suspense, useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import * as THREE from 'three'
import Scene from './Scene'
import { useStore } from '../store'

// The whole 3D background. Loaded as its own chunk (React.lazy in App) so the page UI
// isn't held back by three.js; LoadingScreen reads progress from the store instead of drei.

function Backdrop() {
  // 点击空白处收起详情
  const setActive = useStore((s) => s.setActive)
  return (
    <mesh position={[0, 0, -40]} onClick={() => setActive(null)}>
      <planeGeometry args={[600, 300]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

function ProgressBridge() {
  const { progress } = useProgress()
  useEffect(() => useStore.getState().setProgress(progress), [progress])
  return null
}

// Frame pacing. The scene used to redraw at the screen's full refresh rate (144-200 times a
// second on fast screens) even when nothing moved. Now it draws at full rate only while
// something can change: scrolling, the pointer (it tilts the camera), resizing, and the intro.
// Otherwise ~24fps, which is the backdrop grain's own refresh rate, so idle frames look the same.
const IDLE_FPS = 24
const SETTLE_MS = 2500 // camera damping and focus settle within ~2s of the last input
const INTRO_MS = 8000 // loader fade, avatar scale-up and the light bands sweeping in

function Pacer() {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    let activeUntil = performance.now() + INTRO_MS
    let last = 0
    let raf = 0
    const wake = () => {
      activeUntil = Math.max(activeUntil, performance.now() + SETTLE_MS)
    }
    const tick = (t: number) => {
      if (t < activeUntil || t - last >= 1000 / IDLE_FPS) {
        last = t
        invalidate()
      }
      // must come after invalidate(): the other way round, r3f only draws every second frame
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const unsub = useStore.subscribe((s, prev) => {
      if (s.entered !== prev.entered) activeUntil = performance.now() + INTRO_MS
    })
    const evs = ['scroll', 'pointermove', 'pointerdown', 'wheel', 'touchmove', 'keydown', 'resize'] as const
    evs.forEach((e) => window.addEventListener(e, wake, { passive: true }))
    return () => {
      cancelAnimationFrame(raf)
      unsub()
      evs.forEach((e) => window.removeEventListener(e, wake))
    }
  }, [invalidate])
  return null
}

export default function Stage({ hidden }: { hidden: boolean }) {
  return (
    <>
      <ProgressBridge />
      <Canvas
        frameloop={hidden ? 'never' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 5, 19], fov: 39, near: 0.1, far: 500 }}
        gl={{ antialias: false, stencil: false, depth: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <color attach="background" args={['#0a0e16']} />
        {/* no PerformanceMonitor: it reads the slower idle frame rate as lag and would cut resolution */}
        <Pacer />
        <Suspense fallback={null}>
          <Backdrop />
          <Scene />
        </Suspense>
      </Canvas>
    </>
  )
}

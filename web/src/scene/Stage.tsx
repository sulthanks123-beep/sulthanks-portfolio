import { Suspense, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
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

export default function Stage({ hidden }: { hidden: boolean }) {
  return (
    <>
      <ProgressBridge />
      <Canvas
        frameloop={hidden ? 'never' : 'always'}
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={[1, 1.5]}
        camera={{ position: [0, 5, 19], fov: 39, near: 0.1, far: 500 }}
        gl={{ antialias: false, stencil: false, depth: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <color attach="background" args={['#0a0e16']} />
        <Suspense fallback={null}>
          <Backdrop />
          <Scene />
        </Suspense>
      </Canvas>
    </>
  )
}

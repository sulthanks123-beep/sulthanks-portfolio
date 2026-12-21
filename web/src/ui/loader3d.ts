import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { S_HOLES, S_OUTLINE } from './sOutline'

// The loader's chrome S as a real 3D object: the logo's traced outline is extruded with a
// bevel, the original artwork sits on its front face, and the sides are polished violet metal.
// Plain three.js (no React) so it starts as soon as the shared three chunk arrives.

const toPts = (flat: number[]) => {
  const pts: THREE.Vector2[] = []
  for (let i = 0; i < flat.length; i += 2) pts.push(new THREE.Vector2((flat[i] - 240) / 240, -(flat[i + 1] - 240) / 240))
  return pts
}

export type LoaderS = {
  setProgress: (p: number) => void
  spin: () => void
  dispose: () => void
}

export function startLoaderS(canvas: HTMLCanvasElement, artUrl: string, onReady: () => void): LoaderS {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
  camera.position.set(0, 0, 6.4)

  const shape = new THREE.Shape(toPts(S_OUTLINE))
  for (const h of S_HOLES) shape.holes.push(new THREE.Path(toPts(h)))
  const depth = 0.16
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.018,
    bevelSegments: 4,
    curveSegments: 1,
  })
  geo.translate(0, 0, -depth / 2)
  // front/back faces sample the artwork by position, so the logo lines up with its own outline
  const pos = geo.attributes.position
  const uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + 1) / 2, (pos.getY(i) + 1) / 2)
  uv.needsUpdate = true

  const face = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.45,
    roughness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.4,
  })
  const side = new THREE.MeshPhysicalMaterial({
    color: 0x8f6bff,
    metalness: 1,
    roughness: 0.18,
    clearcoat: 1,
    envMapIntensity: 0.4,
  })
  new THREE.TextureLoader().load(artUrl, (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    face.map = t
    face.needsUpdate = true
    onReady()
  })
  const mesh = new THREE.Mesh(geo, [face, side])
  scene.add(mesh)

  const key = new THREE.PointLight(0xc9b8ff, 18, 20)
  const rim = new THREE.PointLight(0x7644ff, 30, 20)
  scene.add(key, rim)

  let target = 0
  let lit = 0
  let spinFrom = -1
  let raf = 0
  const clock = new THREE.Clock()

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  const loop = () => {
    raf = requestAnimationFrame(loop)
    const t = clock.getElapsedTime()
    lit += (target - lit) * 0.08
    // the metal wakes up as the site loads
    face.envMapIntensity = 0.35 + lit * 1.05
    side.envMapIntensity = 0.35 + lit * 1.25
    key.intensity = 6 + lit * 22
    key.position.set(Math.cos(t * 0.8) * 3, 1.6, 3)
    rim.position.set(Math.sin(t * 0.6) * -3, -1.4, 1.5)
    const sway = Math.sin(t * 0.8) * 0.62
    if (spinFrom >= 0) {
      // one fast turn before it flies off
      const k = Math.min(1, (t - spinFrom) / 0.7)
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
      mesh.rotation.y = sway + e * Math.PI * 2
    } else {
      mesh.rotation.y = sway
    }
    mesh.rotation.x = Math.sin(t * 0.6) * 0.12
    mesh.position.y = Math.sin(t * 1.2) * 0.04
    mesh.scale.setScalar(0.9 + lit * 0.1)
    renderer.render(scene, camera)
  }
  loop()

  return {
    setProgress: (p) => {
      target = Math.min(Math.max(p / 100, 0), 1)
    },
    spin: () => {
      spinFrom = clock.getElapsedTime()
    },
    dispose: () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      geo.dispose()
      face.map?.dispose()
      face.dispose()
      side.dispose()
      envTex.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

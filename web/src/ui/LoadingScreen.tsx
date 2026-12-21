import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import type { LoaderS } from './loader3d'

// Loader: the chrome S as a real 3D object turns in the light while a giant SULTHAN stands up
// letter by letter as the files arrive (each letter is a share of the progress). At 100% the S
// spins once, the letters fall away, a glowing circle opens onto the hero from the S, and the S
// flies into the hero's spinning badge.
// Progress comes from three's LoadingManager (via the store); the counter eases toward the
// highest value seen so it never jumps backwards when files register in batches.
const S_IMG = `${import.meta.env.BASE_URL}images/chrome-s.webp`
const NAME = 'SULTHAN'

function Digits({ value }: { value: number }) {
  const s = String(value)
  return (
    <span className="ld-digits">
      {s.split('').map((d, i) => (
        // key by place value so a column keeps its identity and rolls instead of re-mounting
        <span key={s.length - i} className="ld-col">
          <span className="ld-reel" style={{ transform: `translateY(${-Number(d) * 10}%)` }}>
            {'0123456789'.split('').map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  )
}

export default function LoadingScreen() {
  const progress = useStore((s) => s.progress)
  const [reached, setReached] = useState(false)
  const [phase, setPhase] = useState<'load' | 'full' | 'exit'>('load')
  const [removed, setRemoved] = useState(false)
  const [shown, setShown] = useState(0)
  const [ready3d, setReady3d] = useState(false)
  const peak = useRef(0)
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const s3d = useRef<LoaderS | null>(null)
  peak.current = Math.max(peak.current, Math.round(Math.min(Math.max(progress, 0), 100)))

  // the real loader is on screen now: drop the static copy from index.html
  useEffect(() => document.getElementById('pre-ld')?.remove(), [])

  // the 3D S; the flat logo stays on screen until it is ready (or if WebGL is unavailable)
  useEffect(() => {
    let dead = false
    import('./loader3d')
      .then(({ startLoaderS }) => {
        if (dead || !canvasRef.current) return
        try {
          s3d.current = startLoaderS(canvasRef.current, S_IMG, () => !dead && setReady3d(true))
        } catch {
          /* no WebGL: keep the flat logo */
        }
      })
      .catch(() => {})
    return () => {
      dead = true
      s3d.current?.dispose()
      s3d.current = null
    }
  }, [])

  // ease the counter toward the real progress (interval, so it also runs in background tabs)
  useEffect(() => {
    const id = setInterval(() => {
      setShown((v) => {
        const target = peak.current
        if (v >= target) return v
        return Math.min(target, v + Math.max(1, Math.round((target - v) * 0.18)))
      })
    }, 30)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    s3d.current?.setProgress(shown)
  }, [shown, ready3d])

  useEffect(() => {
    if (progress >= 100) setReached(true)
  }, [progress])

  // 100%: spin, letters fall away, the circle opens from the S and the S flies into the badge
  useEffect(() => {
    if (!reached || shown < 100) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setPhase('full')
    if (!reduced) s3d.current?.spin()
    const t1 = setTimeout(() => {
      const box = boxRef.current
      const target = document.querySelector('.spin-badge .spin-s')
      if (box) {
        const a = box.getBoundingClientRect()
        const b = target?.getBoundingClientRect()
        // fly only when the badge is actually on screen (it is hidden on phones)
        if (!reduced && b && b.width > 0 && b.top >= 0 && b.bottom <= innerHeight) {
          box.style.setProperty('--fx', `${b.left + b.width / 2 - (a.left + a.width / 2)}px`)
          box.style.setProperty('--fy', `${b.top + b.height / 2 - (a.top + a.height / 2)}px`)
          // the logo fills about 58% of its box
          box.style.setProperty('--fs', String(b.width / (a.width * 0.58)))
          box.classList.add('is-flying')
        }
      }
      setPhase('exit')
      useStore.getState().enter() // starts the hero opening sequence
    }, reduced ? 100 : 650)
    const t2 = setTimeout(() => document.documentElement.classList.add('ld-landed'), reduced ? 100 : 1750)
    const t3 = setTimeout(() => setRemoved(true), reduced ? 800 : 2000)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [reached, shown])

  if (removed) return null

  return (
    <div className={`loading-screen ld-${phase}`} aria-hidden="true">
      <div className="ld-portal" />
      <div className="ld-letters">
        {NAME.split('').map((ch, i) => (
          <span
            key={i}
            className={`ld-l${shown >= ((i + 1) * 100) / (NAME.length + 1) ? ' up' : ''}`}
            style={{ '--i': i } as React.CSSProperties}
          >
            {ch}
          </span>
        ))}
      </div>
      <div className={`ld-sbox${ready3d ? ' is-3d' : ''}`} ref={boxRef}>
        <img className="ld-s-flat" src={S_IMG} alt=""/>
        <canvas className="ld-s-canvas" ref={canvasRef} />
      </div>
      <div className="ld-count">
        <Digits value={shown} />
        <small>%</small>
      </div>
      <span className="ld-name">Sulthan K S</span>
      <span className="ld-role">Performance marketer, Dubai</span>
    </div>
  )
}

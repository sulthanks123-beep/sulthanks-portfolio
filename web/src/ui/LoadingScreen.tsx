import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'

// Loader: a small chrome S fills with light from the bottom as the 3D files arrive, with a
// rolling counter above it. At 100% the black screen opens as a circle from the S, and the
// S flies into the hero's spinning badge, so the loader becomes part of the page.
// Progress comes from three's LoadingManager (via the store); the counter eases toward the
// highest value seen so it never jumps backwards when files register in batches.
const S_IMG = `${import.meta.env.BASE_URL}images/chrome-s.webp`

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
  const peak = useRef(0)
  const markRef = useRef<HTMLDivElement>(null)
  peak.current = Math.max(peak.current, Math.round(Math.min(Math.max(progress, 0), 100)))

  // the real loader is on screen now: drop the static copy from index.html
  useEffect(() => document.getElementById('pre-ld')?.remove(), [])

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
    if (progress >= 100) setReached(true)
  }, [progress])

  // 100%: flash the full S, then open the portal and fly the S into the hero badge
  useEffect(() => {
    if (!reached || shown < 100) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setPhase('full')
    const t1 = setTimeout(() => {
      const mark = markRef.current
      const target = document.querySelector('.spin-badge .spin-s')
      if (mark) {
        const a = mark.getBoundingClientRect()
        const b = target?.getBoundingClientRect()
        // fly only when the badge is actually on screen (it is hidden on phones)
        if (!reduced && b && b.width > 0 && b.top >= 0 && b.bottom <= innerHeight) {
          mark.style.setProperty('--fx', `${b.left + b.width / 2 - (a.left + a.width / 2)}px`)
          mark.style.setProperty('--fy', `${b.top + b.height / 2 - (a.top + a.height / 2)}px`)
          mark.style.setProperty('--fs', String(b.width / a.width))
          mark.classList.add('is-flying')
        }
      }
      setPhase('exit')
      useStore.getState().enter() // starts the hero opening sequence
    }, reduced ? 100 : 380)
    const t2 = setTimeout(() => document.documentElement.classList.add('ld-landed'), reduced ? 100 : 1450)
    const t3 = setTimeout(() => setRemoved(true), reduced ? 800 : 1700)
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
      <div className="ld-stage">
        <div className="ld-count">
          <Digits value={shown} />
          <small>%</small>
        </div>
        <div className="ld-mark" ref={markRef} style={{ '--p': shown } as React.CSSProperties}>
          <img className="ld-s-base" src={S_IMG} alt="" fetchPriority="high" />
          <img className="ld-s-fill" src={S_IMG} alt="" />
          <span className="ld-scan" />
        </div>
      </div>
      <span className="ld-name">Sulthan K S</span>
      <span className="ld-role">Performance marketer, Dubai</span>
    </div>
  )
}

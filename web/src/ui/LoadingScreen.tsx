import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'

// Loader: a chrome S fills with light inside a progress ring while the 3D files arrive, with a
// rolling counter above and the services ticking past below. At 100% the finished ring becomes a
// window onto the hero, the window opens to full screen, and the S flies into the hero badge.
// Progress comes from three's LoadingManager (via the store); the counter eases toward the
// highest value seen so it never jumps backwards when files register in batches.
const S_IMG = `${import.meta.env.BASE_URL}images/chrome-s.webp`
const WORDS = ['Meta Ads', 'Google Ads', 'WhatsApp leads', 'Content that converts']
const RING_C = 2 * Math.PI * 46 // circumference of the r=46 ring in a 100-unit viewBox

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
  const [word, setWord] = useState(0)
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
    const id = setInterval(() => setWord((w) => (w + 1) % WORDS.length), 1100)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (progress >= 100) setReached(true)
  }, [progress])

  // 100%: the ring becomes a window onto the hero, then the window opens and the S flies to the badge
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
    }, reduced ? 100 : 620)
    const t2 = setTimeout(() => document.documentElement.classList.add('ld-landed'), reduced ? 100 : 1700)
    const t3 = setTimeout(() => setRemoved(true), reduced ? 800 : 1950)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [reached, shown])

  if (removed) return null

  return (
    <div className={`loading-screen ld-${phase}`} style={{ '--ld-p': shown } as React.CSSProperties} aria-hidden="true">
      <div className="ld-portal" />
      <div className="ld-stage">
        <span className="ld-aura" />
        <svg className="ld-ring" viewBox="0 0 100 100">
          <defs>
            <linearGradient id="ldRingGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#c9b8ff" />
              <stop offset="1" stopColor="#7644ff" />
            </linearGradient>
          </defs>
          <circle className="ld-ring-track" cx="50" cy="50" r="46" />
          <circle
            className="ld-ring-fill"
            cx="50"
            cy="50"
            r="46"
            strokeDasharray={RING_C}
            style={{ strokeDashoffset: RING_C * (1 - shown / 100) }}
          />
        </svg>
        <span className="ld-spark" />
        <div className="ld-count">
          <Digits value={shown} />
          <small>%</small>
        </div>
        <div className="ld-mark" ref={markRef}>
          <img className="ld-s-base" src={S_IMG} alt="" fetchPriority="high" />
          <img className="ld-s-fill" src={S_IMG} alt="" />
          <span className="ld-scan" />
        </div>
        <div className="ld-words">
          <span key={word} className="ld-word">
            {WORDS[word]}
          </span>
        </div>
      </div>
      <span className="ld-name">Sulthan K S</span>
      <span className="ld-role">Performance marketer, Dubai</span>
    </div>
  )
}

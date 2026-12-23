import type React from 'react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
// import NoiseOverlay from './ui/NoiseOverlay'
import Resume from './ui/Resume'
import Works from './ui/Works'
import Extras from './ui/Extras'
import FloatingNav from './ui/FloatingNav'
import CustomCursor from './ui/CustomCursor'
import { DubaiClock, ScrambleText, SpinBadge } from './ui/Flair'
import { startSmoothScroll } from './ui/smoothScroll'
import LoadingScreen from './ui/LoadingScreen'
import { useStore } from './store'
import { CONTACT } from './data/extras'

// 3D background in its own chunk so the UI isn't blocked by three.js
const Stage = lazy(() => import('./scene/Stage'))

type Lang = 'en' | 'zh'

// About copy. The site is English-only; both language keys share the same text.
const ABOUT = {
  title: 'About Sulthan',
  paragraphs: [
    "I'm Sulthan — a digital marketer in Dubai and performance marketing specialist for founders. I build ads and content that convert, with Meta Ads, Google Ads and strategy behind 20+ brands. Based in Dubai, UAE. From Kerala, India.",
  ],
}
const COPY = { en: ABOUT, zh: ABOUT }

function Hero({ lang, cueOpacity }: { lang: Lang; cueOpacity: MotionValue<number> }) {
  const { title, paragraphs } = COPY[lang]
  const aboutRef = useRef(null)
  // 触发起点提前：about 顶部位于视口 60% 处即开始（offset[0] 进度 0），到达顶部为进度 1
  const { scrollYProgress } = useScroll({
    target: aboutRef,
    offset: ['start 0.5', 'start start'] // fade starts once the block's top passes mid-screen,
  })
  // 透明度在 about 顶部升到约 30vh 时归 0：起点 60%→进度 p 时顶部在 0.6×(1−p)，
  // 令 =0.3 解得 p=0.5，故 opacity 区间 [0, 0.5]
  // no blur here on purpose: a scroll-linked blur repainted this whole block every frame over the 3D
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  // 视差：标题上升更快、字距随滚动拉开；正文上升慢一点
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -96])
  const bodyY = useTransform(scrollYProgress, [0, 1], [0, -52])
  const titleSpacing = useTransform(scrollYProgress, [0, 1], ['0em', '0.06em']) // small: script letters must stay joined
  return (
    <section className="hero">
      <motion.div
        className="about"
        lang={lang}
        ref={aboutRef}
        style={{ opacity }}
      >
        {/* 入场动画放内层，避免其 fill 锁住 opacity 覆盖外层滚动 opacity */}
        <div className="about-intro">
          <motion.h1 className="about-title" style={{ y: titleY, letterSpacing: titleSpacing }}>
            {/* one span per word for the Apple-style word-by-word entrance */}
            {title.split(' ').map((w, k) => (
              <span key={k} className="tw" style={{ '--i': k } as React.CSSProperties}>
                {w}{' '}
              </span>
            ))}
            {/* keyword for search engines and screen readers; the visible title stays short */}
            <span className="sr-only">, digital marketer in Dubai</span>
          </motion.h1>
          {paragraphs.map((p, i) => (
            <motion.p key={i} className="about-body" style={{ y: bodyY }}>
              {/* one span per word so the opening sequence can bring them in one after another */}
              {p.split(' ').map((w, k) => (
                <span key={k} className="hw" style={{ '--i': k } as React.CSSProperties}>
                  {w}{' '}
                </span>
              ))}
            </motion.p>
          ))}
          <motion.div className="hero-cta" style={{ y: bodyY }}>
            <a
              className="lead-btn hero-cta-main"
              href={`${CONTACT.whatsapp}?text=${encodeURIComponent("Hi Sulthan, I'd like a free review of my ad account.")}`}
              target="_blank"
              rel="noopener"
              data-magnetic
              onClick={() => window.gtag?.('event', 'generate_lead', { method: 'hero_cta' })}
            >
              Get a free ad review
            </a>
            <a className="hero-cta-link" href="results/">
              See results
            </a>
          </motion.div>
        </div>
      </motion.div>
      <SpinBadge />
      <div className="hero-sweep" aria-hidden="true" />
      <motion.div className="scroll-cue" style={{ opacity: cueOpacity }} aria-hidden="true">
        <span className="scroll-cue-label">{lang === 'en' ? 'SCROLL' : '向下滚动'}</span>
        <span className="scroll-cue-track">
          <span className="scroll-cue-dot" />
        </span>
      </motion.div>
    </section>
  )
}

function LangToggle({ lang, onToggle }: { lang: Lang; onToggle: () => void }) {
  return (
    <button className="lang-toggle" onClick={onToggle} aria-label="切换语言 / Switch language">
      {lang === 'en' ? '中文' : 'EN'}
    </button>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  useEffect(() => startSmoothScroll(), [])
  // Scroll reveals for plain elements below the hero (contact tiles, form lines, footer):
  // each gets .io, then .io-in the first time it enters view; --j staggers siblings.
  useEffect(() => {
    const sel = '.ct-tile, .lead-line, .lead-group, .lead-send, .ft-cta-line, .ft-cta-actions .ft-btn, .ft-col, .wk-gallery-title'
    const els = Array.from(document.querySelectorAll<HTMLElement>(sel))
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.classList.add('io-in')
          io.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    )
    els.forEach((el) => {
      const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.className === el.className) : [el]
      el.style.setProperty('--j', String(Math.max(0, sibs.indexOf(el))))
      el.classList.add('io')
      io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  // Glass cards tilt toward the cursor (mouse only); the CSS reads --rx/--ry
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const SEL = '.ex-card, .ex-step, .ex-quote, .lead, .ex-contact-side'
    let cur: HTMLElement | null = null
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(SEL) as HTMLElement | null
      if (cur && cur !== el) {
        cur.style.setProperty('--rx', '0deg')
        cur.style.setProperty('--ry', '0deg')
      }
      cur = el
      if (!el) return
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      el.style.setProperty('--rx', `${(-py * 7).toFixed(2)}deg`)
      el.style.setProperty('--ry', `${(px * 9).toFixed(2)}deg`)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // Headings lean with scroll speed and settle back when scrolling stops. Writes --lean on the
  // few headings only (on the root it restyled the whole page every frame) and sleeps when idle.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const heads = Array.from(document.querySelectorAll<HTMLElement>('.ex-head, .calc-title, .ft-cta-line'))
    let last = window.scrollY
    let lean = 0
    let shown = 0
    let raf = 0
    const tick = () => {
      const y = window.scrollY
      const v = y - last // px per frame
      last = y
      lean += (Math.max(-6, Math.min(6, v * 0.18)) - lean) * 0.12
      if (Math.abs(lean - shown) > 0.02) {
        shown = lean
        heads.forEach((h) => h.style.setProperty('--lean', `${lean.toFixed(2)}deg`))
      }
      // keep ticking while scrolling or still settling back to upright
      raf = v !== 0 || Math.abs(lean) > 0.02 ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    window.addEventListener('scroll', wake, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', wake)
    }
  }, [])

  // once the loader starts to fade, mark the page so the hero's opening sequence plays
  const entered = useStore((s) => s.entered)
  useEffect(() => {
    document.documentElement.classList.toggle('is-entered', entered)
  }, [entered])

  // Stop redrawing the 3D scene while the opaque lower section (.extras) fully covers the
  // screen; it resumes as soon as you scroll back up. Saves the GPU most of the page.
  const [sceneHidden, setSceneHidden] = useState(false)
  useEffect(() => {
    const check = () => {
      const ex = document.querySelector('.extras')
      setSceneHidden(!!ex && ex.getBoundingClientRect().top <= -2)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [])
  const { scrollY } = useScroll()
  // 作品区蒙层：以作品区顶部从视口底进入到视口中部的进度，驱动 3D 渐暗 + 模糊
  const worksRef = useRef(null)
  const { scrollYProgress: worksProgress } = useScroll({
    target: worksRef,
    offset: ['start end', 'start center'],
  })
  const fogBg = useTransform(
    worksProgress,
    [0, 1],
    ['rgba(8, 11, 18, 0)', 'rgba(8, 11, 18, 0.41)'] // 压暗减半（原 0.82）
  )
  const fogBlur = useTransform(worksProgress, [0, 1], ['blur(0px)', 'blur(10px)'])
  // 滚动渐暗：离开首屏后压暗 3D 场景，保证履历文字可读
  const scrimOpacity = useTransform(scrollY, [0, 520], [0, 0.4])
  // 首屏滚动提示随之淡出
  const cueOpacity = useTransform(scrollY, [0, 160], [1, 0])
  // 首屏底部渐变底色：开始滑动后淡出
  const heroGradientOpacity = useTransform(scrollY, [0, 240], [1, 0])
  // 磨砂右轨：进入履历区后淡入（首屏不磨砂）
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const railOpacity = useTransform(scrollY, [vh * 0.5, vh * 1.1], [0, 1])
  // 首屏装饰画框/角标：滚动后淡出
  const heroChromeOpacity = useTransform(scrollY, [0, 280], [1, 0])

  return (
    <>
      {/* 加载遮罩：模型全部加载完成前覆盖全屏，完成后淡出 */}
      <LoadingScreen />

      {/* 固定的 3D 背景 */}
      <div className="scene-bg">
        <Suspense fallback={null}>
          <Stage hidden={sceneHidden} />
        </Suspense>
      </div>

      {/* 滚动渐暗蒙层 */}
      <motion.div className="scrim" style={{ opacity: scrimOpacity }} aria-hidden="true" />

      {/* 作品区固定蒙层：仅压暗（减半），模糊先注释掉 */}
      <motion.div
        className="stage-fog"
        style={{ background: fogBg /* , backdropFilter: fogBlur, WebkitBackdropFilter: fogBlur */ }}
        aria-hidden="true"
      />

      {/* 固定磨砂右轨（进入履历区淡入） */}
      <motion.div className="glass-rail" style={{ opacity: railOpacity }} aria-hidden="true" />

      {/* 首屏底部渐变底色，滚动后淡出 —— 暂时注释查看效果 */}
      {/* <motion.div
        className="hero-gradient"
        style={{ opacity: heroGradientOpacity }}
        aria-hidden="true"
      /> */}

      {/* Language toggle hidden; the site is English-only */}
      {/* <LangToggle lang={lang} onToggle={() => setLang((l) => (l === 'en' ? 'zh' : 'en'))} /> */}

      {/* 首屏装饰：发丝内框 + 四角定位标 + 角标元数据（随滚动淡出） */}
      <motion.div className="hero-chrome" style={{ opacity: heroChromeOpacity }} aria-hidden="true">
        <div className="hero-frame" />
        <span className="hero-mark tl">+</span>
        <span className="hero-mark tr">+</span>
        <span className="hero-mark bl">+</span>
        <span className="hero-mark br">+</span>
        <div className="hero-meta hm-tl">
          <ScrambleText className="hm-name" text="Sulthan K S" />
          <span>Performance Marketer</span>
        </div>
        <div className="hero-meta hm-tr">
          <DubaiClock />
        </div>
        <div className="hero-meta hm-bl">Content · Ads · Strategy</div>
        <div className="hero-meta hm-right">Based in Dubai, UAE</div>
      </motion.div>

      {/* Film-grain overlay turned off: it showed as dark specks on the character's face */}
      {/* <NoiseOverlay /> */}

      {/* Desktop cursor + magnetic buttons */}
      <CustomCursor />

      {/* Floating glass section menu (appears after the hero) */}
      <FloatingNav />

      {/* 可滚动内容 */}
      <main className="content">
        <Hero lang={lang} cueOpacity={cueOpacity} />
        <Resume lang={lang} />
        <Works lang={lang} innerRef={worksRef} />
        <Extras />
      </main>
    </>
  )
}

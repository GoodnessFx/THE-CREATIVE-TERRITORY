import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useReducedMotion } from 'motion/react'
import { opening, type Frame } from './content/opening'
import wordmark from './content/wordmark.svg?raw'
import { createBrowserRouter, Link, RouterProvider, useLocation } from 'react-router'
import { Scenes } from './Scenes'
import { SoundControl } from './StudioUI'
import { Admin, ClientGallery, Missing, Project } from './Workflow'
import { chapters, projects } from './content/studio'

gsap.registerPlugin(ScrollTrigger)

const shotEase = 'cubic-bezier(0.76, 0, 0.24, 1)'
const mono = 'font-mono text-sm uppercase tracking-[0.13em]'
const sessionKey = 'tct-opening-v1'
const slices = Array.from({ length: 12 }, (_, index) => index)
const pageLengths = [400, 330, 275, 220, 175, 140, 110, 95, 80, 75, 50, 50]
const wordmarkMask = `url("data:image/svg+xml,${encodeURIComponent(wordmark)}")`

function seenOpening() {
  try { return sessionStorage.getItem(sessionKey) === '1' } catch { return false }
}

function Mark({ className = '' }: { className?: string }) {
  return <span className={`font-display tracking-[-0.05em] ${className}`} aria-hidden="true">TCT<span className="text-violet">.</span></span>
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">{diagonal ? <path d="M5 15 15 5M6 5h9v9" /> : <path d="M10 3v13m-5-5 5 5 5-5" />}</svg>
}

function Aperture() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 200" className="iris absolute inset-0 size-full opacity-0">
      <circle cx="100" cy="100" r="98" fill="#f4f1ea" stroke="#8b6cff" />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d="M100 100 31 31A98 98 0 0 1 148 15Z" transform={`rotate(${i * 60} 100 100)`} fill={i % 2 ? '#e9e1fa' : '#f4f1ea'} stroke="#8b6cff" strokeOpacity=".45" />)}
    </svg>
  )
}

function Splash({ skip }: { skip: () => void }) {
  return (
    <div data-splash className="pointer-events-none fixed inset-0 z-40 text-ink" role="region" aria-label="Opening sequence">
      <div data-black className="absolute inset-0 bg-bone" />
      <div data-intro-hud className={`absolute inset-x-5 top-6 flex items-center justify-between opacity-0 sm:inset-x-10 ${mono}`}>
        <span className="flex items-center gap-3"><span className="size-2.5 rounded-full bg-[#e53228] motion-safe:animate-[rec_1.1s_steps(2,end)_infinite]" /> REC</span>
        <span data-time>00:00:00:00</span>
      </div>
      <div data-lens className="absolute top-1/2 left-1/2 grid size-45 -translate-1/2 place-items-center sm:size-58">
        <svg aria-hidden="true" viewBox="0 0 200 200" className="absolute inset-0 size-full overflow-visible">
          <circle data-ring cx="100" cy="100" r="98" pathLength="1" fill="none" stroke="#8b6cff" strokeWidth=".9" strokeDasharray="1" strokeDashoffset="1" />
          <g data-focus opacity="0" fill="none" stroke="#050505" strokeWidth="1.2">
            <path d="M60 80V69h11m58 0h11v11m0 40v11h-11m-58 0H60v-11" />
          </g>
          <path data-ticks d="M100 2v8m98 90h-8m-90 98v-8M2 100h8" fill="none" stroke="#5134b6" opacity="0" />
        </svg>
        <div data-monogram className="opacity-0 blur-[20px]"><Mark className="text-5xl sm:text-6xl" /></div>
        <Aperture />
      </div>
      <div data-pages className="absolute top-1/2 left-1/2 aspect-[16/10] w-[min(76vw,720px)] -translate-1/2 opacity-0 [perspective:1100px]">
        <div data-page className="absolute inset-0 overflow-hidden border border-ink/20 bg-white shadow-2xl">
          <img data-flip-image src={opening.flipImages[0]} alt="" className="size-full object-cover" />
          <div data-wash className="absolute inset-0 bg-linear-to-tr from-[#ff2719]/50 via-transparent to-violet/65 mix-blend-screen" />
        </div>
      </div>
      <div data-flash className="absolute inset-0 bg-white opacity-0" />
      <button data-skip onClick={skip} className={`invisible pointer-events-auto absolute right-5 bottom-6 flex min-h-11 items-center gap-4 rounded-full border border-ink/30 bg-white/90 px-5 text-ink backdrop-blur-sm transition-colors hover:bg-ink hover:text-bone active:scale-97 sm:right-10 ${mono}`}>{opening.skip}<span aria-hidden="true">↗</span></button>
    </div>
  )
}

function Title({ frame, play, lite, strips }: { frame: Frame; play: boolean; lite: boolean; strips: boolean }) {
  const [videoFailed, setVideoFailed] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const node = video.current
    if (!node) return
    if (play && !document.hidden) node.play().catch(() => {})
    const toggle = () => { if (play && !document.hidden) node.play().catch(() => {}); else node.pause() }
    document.addEventListener('visibilitychange', toggle)
    return () => { node.pause(); document.removeEventListener('visibilitychange', toggle) }
  }, [play])
  return (
    <h1 className="relative w-full" aria-label={opening.name}>
      <span className="mb-2 flex items-center justify-center gap-3 font-display text-[clamp(1.55rem,4.4vw,4.75rem)] leading-none tracking-[0.1em] sm:mb-3 sm:gap-5" aria-hidden="true">
        <span className="h-px w-5 bg-violet sm:w-9" />THE<span className="h-px w-5 bg-violet sm:w-9" />
      </span>
      {strips && <svg className="absolute size-0" aria-hidden="true"><defs><clipPath id="title-strips" clipPathUnits="objectBoundingBox">
        {slices.map(i => <rect key={i} data-strip x={i % 2 ? 1 : -1} y={i / 12} width="1" height=".085" />)}
      </clipPath></defs></svg>}
      <div data-title-image aria-hidden="true" className="relative aspect-[1200/570] w-full overflow-hidden bg-cover bg-center sm:aspect-[1200/423]" style={{
        maskImage: wordmarkMask, maskSize: '100% 100%', maskRepeat: 'no-repeat',
        clipPath: strips ? 'url(#title-strips)' : undefined,
        backgroundImage: `url(${frame.poster}), linear-gradient(100deg, #ff9e45, #c46056 43%, #6953de 68%, #a685ff)`,
      }}>
        {!lite && frame.video && !videoFailed && <video ref={video} src={frame.video} poster={frame.poster} preload="metadata" muted playsInline loop onError={() => setVideoFailed(true)} className="absolute inset-0 size-full object-cover" />}
        <div data-pointer-light className="absolute top-1/2 left-1/2 h-4/5 w-2/5 -translate-1/2 bg-[radial-gradient(ellipse,#ffe9d655,transparent_70%)] opacity-0" />
        <div data-sweep className="absolute inset-y-0 -left-1/3 w-1/3 bg-linear-to-r from-transparent via-white/60 to-transparent" />
      </div>
    </h1>
  )
}

function Home() {
  const reduce = useReducedMotion()
  const { hash } = useLocation()
  const [intro, setIntro] = useState(() => !window.location.hash && !seenOpening())
  const [ignite, setIgnite] = useState(false)
  const [revision, setRevision] = useState(0)
  const [frame, setFrame] = useState(0)
  const [parked, setParked] = useState(false)
  const [navHidden, setNavHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLElement>(null)
  const camera = useRef<HTMLDivElement>(null)
  const tilt = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDialogElement>(null)
  const search = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [menuImage, setMenuImage] = useState(0)
  const menuTrigger = useRef<HTMLButtonElement>(null)
  const start = useRef<HTMLButtonElement>(null)
  const smooth = useRef<Lenis | null>(null)
  const focusAfterIntro = useRef(false)

  useEffect(() => {
    if (intro) return
    if (hash) requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }))
    else window.scrollTo({ top:0, behavior:'instant' })
  }, [hash, intro])

  useEffect(() => {
    if (intro) return
    let last = window.scrollY
    const direction = () => {
      const y = window.scrollY
      setScrolled(y > 90)
      if (Math.abs(y - last) < 3) return
      if (!menu.current?.open && !menuTrigger.current?.matches(':focus-visible')) setNavHidden(y > last && y > 85)
      last = y
    }
    const keys = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !menu.current?.open && !document.querySelector('dialog[open]')) {
        e.preventDefault(); setQuery(''); search.current?.showModal()
      }
    }
    window.addEventListener('scroll', direction, { passive: true })
    window.addEventListener('keydown', keys)
    return () => { window.removeEventListener('scroll', direction); window.removeEventListener('keydown', keys) }
  }, [intro])

  const finish = (focus = false) => {
    focusAfterIntro.current = focus
    try { sessionStorage.setItem(sessionKey, '1') } catch { /* storage disabled */ }
    setIntro(false)
  }

  useEffect(() => {
    if (!intro) {
      if (focusAfterIntro.current) start.current?.focus({ preventScroll: true })
      return
    }
    const scope = root.current
    if (!scope) return
    let ticker = 0
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const deadline = window.setTimeout(() => finish(), reduce ? 660 : 5650)
    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.timeline({ onComplete: () => finish() }).to('[data-black]', { opacity: 0, duration: 0.55, ease: 'sine.inOut' })
        return
      }
      const time = scope.querySelector('[data-time]')
      const photo = scope.querySelector<HTMLImageElement>('[data-flip-image]')
      const begun = performance.now()
      const count = () => {
        const ticks = Math.min(132, Math.max(0, Math.floor((performance.now() - begun - 300) * 0.024)))
        if (time) time.textContent = `00:00:${String(Math.floor(ticks / 24)).padStart(2, '0')}:${String(ticks % 24).padStart(2, '0')}`
        ticker = requestAnimationFrame(count)
      }
      count()
      const tl = gsap.timeline({ onComplete: () => finish() })
        .to('[data-intro-hud]', { opacity: 1, duration: .22 }, .3)
        .to('[data-skip]', { autoAlpha: 1, duration: .18 }, .5)
        .to('[data-ring]', { attr: { 'stroke-dashoffset': 0 }, duration: .58, ease: 'power2.inOut' }, .6)
        .to('[data-monogram]', { opacity: 1, duration: .3 }, .65)
        .to('[data-monogram]', { filter: 'blur(0px)', duration: .32, ease: 'power3.out' }, 1.16)
        .fromTo('[data-ticks]', { opacity: 0, rotate: -40, transformOrigin: '100px 100px' }, { opacity: 1, rotate: 0, duration: .36, ease: 'power3.out' }, 1.15)
        .to('[data-focus]', { opacity: 1, duration: .08 }, 1.38)
        .fromTo('.iris', { scale: .4, rotate: -30 }, { opacity: 1, scale: 1, rotate: 0, duration: .19 }, 1.62)
        .set('[data-flash]', { opacity: .85 }, 1.8)
        .set('[data-flash]', { opacity: 0 }, 1.842)
        .to('.iris', { opacity: 0, scale: 1.6, duration: .16 }, 1.88)
        .set('[data-lens]', { opacity: 0 }, 2)
        .set('[data-pages]', { opacity: 1 }, 2)
      let cut = 2
      pageLengths.forEach((length, index) => {
        tl.call(() => {
          if (!photo) return
          photo.src = opening.flipImages[index % opening.flipImages.length]
          photo.style.objectPosition = `${[50, 59, 41, 53][index % 4]}% center`
          photo.style.transform = `scale(${[1, 1.15, 1.26][index % 3]})`
        }, [], cut)
        tl.fromTo('[data-page]', { rotateY: index % 2 ? -62 : 62, xPercent: index % 2 ? -8 : 8, filter: 'blur(5px)' }, { rotateY: 0, xPercent: 0, filter: 'blur(0px)', duration: length / 1000, ease: 'power3.out', immediateRender: false }, cut)
        cut += length / 1000
      })
      tl.to('[data-pages]', { opacity: 0, scale: 1.08, duration: .12 }, 3.92)
        .to('[data-black]', { opacity: 0, duration: .1 }, 4)
        .to('[data-strip]', { attr: { x: 0 }, stagger: .018, duration: .41, ease: 'power4.out' }, 4)
        .fromTo('[data-the-lock]', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .3 }, 4.25)
        .to('[data-the-lock]', { keyframes: { x: [0, -4, 3, -2, 0] }, duration: .2 }, 4.6)
        .call(() => setIgnite(true), [], 4.6)
        .to('[data-sweep]', { xPercent: 410, duration: .62, ease: 'power2.out' }, 4.6)
        .to('[data-intro-hud], [data-skip]', { autoAlpha: 0, duration: .25 }, 5.23)
        .to('[data-chrome]', { opacity: 1, duration: .27 }, 5.23)
    }, scope)
    return () => { ctx.revert(); window.clearTimeout(deadline); cancelAnimationFrame(ticker); document.body.style.overflow = original }
  }, [intro, reduce, revision])

  useEffect(() => {
    if (intro || reduce || parked || opening.frames.length < 2) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setFrame(value => (value + 1) % opening.frames.length)
    }, 1500)
    return () => window.clearInterval(timer)
  }, [intro, reduce, parked])

  useEffect(() => {
    if (intro) return
    const section = track.current
    const stage = camera.current
    const image = stage?.querySelector('[data-title-image]')
    const aperture = section?.querySelector('[data-exit]')
    if (!stage || !section || !image || !aperture) return
    const lenis = reduce ? null : new Lenis({ duration: 1.15, smoothWheel: true })
    smooth.current = lenis
    const tick = (t: number) => lenis?.raf(t * 1000)
    if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(tick) }
    let cut = false
    const destination = () => {
      const size = stage.getBoundingClientRect()
      const field = (stage.querySelector('[data-title-image]') ?? image).getBoundingClientRect()
      return { x: field.left - size.left + 831.2 * field.width / 1200, y: field.top - size.top + 322.5 * field.height / 423, left: size.left, top: size.top }
    }
    let point = destination()
    const ctx = gsap.context(() => {
      const sequence = gsap.timeline({
        scrollTrigger: {
          trigger: section, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true,
          onRefreshInit: () => { gsap.set(stage, { clearProps: 'transform,transformOrigin' }); point = destination() },
          onUpdate: self => {
            const next = self.progress > .98
            if (next !== cut) { cut = next; setParked(next) }
          },
        },
      })
      if (!reduce) sequence.fromTo(stage, { scale: 1, x: 0, y: 0 }, {
        transformOrigin: () => `${point.x}px ${point.y}px`,
        scale: 40, x: () => section.clientWidth / 2 - point.left - point.x, y: () => section.firstElementChild!.clientHeight / 2 - point.top - point.y, ease: 'power2.in', duration: 1,
      }, 0)
      sequence.fromTo('[data-stage-details]', { opacity: 1 }, { opacity: 0, ease: 'none', duration: .35 }, .04)
        .fromTo(aperture, { opacity: 0 }, { opacity: 1, ease: 'sine.inOut', duration: reduce ? .55 : .22 }, reduce ? .15 : .74)
    }, section)
    let cancelled = false
    document.fonts.ready.then(() => { if (!cancelled) ScrollTrigger.refresh() })
    return () => {
      cancelled = true
      ctx.revert()
      gsap.ticker.remove(tick)
      lenis?.destroy()
      smooth.current = null
    }
  }, [intro, reduce])

  const aim = (x: number, y: number) => {
    if (!tilt.current || intro || reduce || window.scrollY > 32) return
    gsap.to(tilt.current, { rotateY: x * 6, rotateX: -y * 6, transformPerspective: 1250, duration: .65, ease: 'power3.out', overwrite: 'auto' })
    const light = tilt.current.querySelector('[data-pointer-light]')
    if (light) gsap.to(light, { left: `${50 + x * 50}%`, top: `${50 + y * 50}%`, opacity: Math.min(.95, (Math.abs(x) + Math.abs(y)) * .75), duration: .45, overwrite: 'auto' })
  }
  const pointer = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    aim(2 * (event.clientX - bounds.left) / bounds.width - 1, 2 * (event.clientY - bounds.top) / bounds.height - 1)
  }

  useEffect(() => {
    if (intro || reduce || !matchMedia('(pointer: coarse)').matches || !('DeviceOrientationEvent' in window) || 'requestPermission' in DeviceOrientationEvent) return
    let baseline: number | null = null
    const move = (event: DeviceOrientationEvent) => {
      if (event.beta === null || event.gamma === null) return
      baseline ??= event.beta
      aim(gsap.utils.clamp(-1, 1, event.gamma / 25), gsap.utils.clamp(-1, 1, (event.beta - baseline) / 25))
    }
    window.addEventListener('deviceorientation', move)
    return () => window.removeEventListener('deviceorientation', move)
  }, [intro, reduce])

  const scrollTo = (end: boolean) => {
    const section = track.current
    const y = end && section ? section.offsetHeight - (section.firstElementChild?.clientHeight ?? window.innerHeight) : 0
    if (smooth.current) smooth.current.scrollTo(y, { lerp: .13, onComplete: () => {
      if (end && document.activeElement === start.current) track.current?.querySelector<HTMLAnchorElement>('[data-exit] a')?.focus({ preventScroll: true })
      if (!end && document.activeElement?.closest('[data-exit]')) start.current?.focus({ preventScroll: true })
    } })
    else window.scrollTo({ top: y, behavior: 'instant' })
  }

  const replay = () => {
    menu.current?.close()
    smooth.current?.scrollTo(0, { immediate: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
    setParked(false)
    setIgnite(false)
    setNavHidden(false)
    setFrame(0)
    setRevision(n => n + 1)
    setIntro(true)
    window.setTimeout(() => root.current?.querySelector<HTMLButtonElement>('[data-skip]')?.focus(), 680)
  }

  const selected = opening.frames[frame]
  return (
    <div ref={root} className="bg-bone text-ink">
      <svg className="pointer-events-none fixed inset-0 z-30 size-full opacity-[.04]" aria-hidden="true"><filter id="film-grain"><feTurbulence type="fractalNoise" baseFrequency=".84" numOctaves="3" stitchTiles="stitch" /></filter><rect width="100%" height="100%" filter="url(#film-grain)" /></svg>
      <header inert={intro} data-chrome className={`fixed inset-x-0 top-0 z-20 bg-bone/90 px-5 backdrop-blur-md transition-transform duration-450 sm:px-10 lg:px-13 ${navHidden ? '-translate-y-full' : ''}`} style={intro ? { opacity: 0 } : undefined} onFocusCapture={() => setNavHidden(false)}>
        <nav aria-label="Main" className="grid h-19 grid-cols-[1fr_auto] items-center border-b border-ink/20 sm:h-22 md:grid-cols-[1fr_auto_1fr]">
          <button type="button" aria-label="Back to opening titles" onClick={() => scrollTo(false)} className="flex min-h-11 items-center gap-3 justify-self-start active:scale-97">
            <Mark className="text-[2rem] leading-none" /><span className="hidden border-l border-ink/25 pl-3 text-left text-sm leading-tight font-semibold tracking-[-0.025em] sm:block">THE CREATIVE<br />TERRITORY</span>
          </button>
          <div className={`hidden items-center gap-8 md:flex ${mono}`}><a className="flex min-h-11 items-center hover:underline" href="#films">Work</a><a className="flex min-h-11 items-center hover:underline" href="#studio">Studio</a><a className="flex min-h-11 items-center hover:underline" href="#credits">Contact</a></div>
          <div className="flex items-center gap-2 justify-self-end">
            <button onClick={() => { setQuery(''); search.current?.showModal() }} className="grid size-11 place-items-center rounded-full border border-ink/20 hover:bg-white" aria-label="Search (Control or Command K)"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4 4"/></svg></button>
            <button ref={menuTrigger} onClick={() => menu.current?.showModal()} aria-haspopup="dialog" aria-controls="opening-menu" className={`group flex min-h-11 items-center gap-3 rounded-full border border-ink/30 px-4 transition-colors hover:border-violet active:scale-97 ${mono}`}>{opening.menu}<span aria-hidden="true" className="grid w-4 gap-[4px]"><i className="h-px w-4 bg-[#5134b6]" /><i className="h-px w-3 justify-self-end bg-[#5134b6]" /></span></button>
          </div>
        </nav>
      </header>
      <main inert={intro}>
        <section ref={track} className="relative h-[200svh]" aria-label="Scene 01 – Opening titles">
          <div onPointerMove={pointer} onPointerLeave={() => aim(0, 0)} className="sticky top-0 isolate h-svh min-h-[480px] overflow-hidden">
            <div data-chrome data-stage-details style={intro ? { opacity: 0 } : undefined} className="pointer-events-none absolute inset-x-5 top-23 bottom-27 flex flex-col justify-between sm:inset-x-10 sm:top-27 sm:bottom-30 lg:inset-x-13">
              <div className={`flex items-center justify-between gap-3 text-[#514c54] ${mono}`}>
                <span className="flex items-center gap-2.5"><span className="inline-block size-1.5 bg-violet" /><span className="sm:hidden">{opening.sceneShort}</span><span className="hidden sm:inline">{opening.scene}</span></span>
                <span className="text-right">{opening.location}</span>
              </div>
              <div className="absolute inset-x-0 top-11 bottom-7 text-ink/40">
                <span className="absolute top-0 left-0 size-3 border-t border-l" /><span className="absolute top-0 right-0 size-3 border-t border-r" />
                <span className="absolute bottom-0 left-0 size-3 border-b border-l" /><span className="absolute right-0 bottom-0 size-3 border-r border-b" />
              </div>
              <div className={`flex items-center justify-between gap-3 text-[#514c54] ${mono}`}><span>{opening.director}</span><span className="text-right">{opening.concept}</span></div>
            </div>
            <div className="absolute inset-x-[8%] top-1/2 mx-auto max-w-[calc((100svh_-_270px)*2.35)] -translate-y-[53%] max-sm:max-w-none sm:inset-x-[9%] lg:inset-x-[10%]">
              <div ref={camera}>
                <div data-the-lock ref={tilt}>
                  <div className={intro || parked ? '' : 'motion-safe:animate-[breathe_8s_ease-in-out_infinite_alternate]'}>
                    <Title key={selected.video ?? 'stills'} frame={selected} play={(!intro || ignite) && !parked} lite={!!reduce} strips={intro && !reduce} />
                  </div>
                </div>
              </div>
            </div>
            <div data-exit className="pointer-events-none absolute inset-0 z-5 bg-[#211741] text-bone opacity-0" aria-hidden={!parked} style={{ backgroundImage: `linear-gradient(0deg, #050505b0, transparent 45%), url(${selected.poster})`, backgroundPosition: 'center', backgroundSize: 'cover' }}>
              <div className={`absolute inset-x-5 bottom-8 flex items-end justify-between gap-5 sm:inset-x-10 ${mono}`}>
                <p className="max-w-[25ch] bg-ink/90 p-3">{opening.cut} <span className="mt-1 block text-[#c5afff]">{opening.concept}</span></p>
                <a tabIndex={parked ? 0 : -1} href="#showreel" className={`inline-flex min-h-11 items-center rounded-full border border-bone/60 bg-ink px-4 active:scale-97 ${parked ? 'pointer-events-auto' : ''}`}>Showreel ↓</a>
              </div>
            </div>
            <div data-chrome data-stage-details style={intro ? { opacity: 0 } : undefined} className="absolute inset-x-5 bottom-0 grid h-23 grid-cols-[auto_1fr_auto] items-center gap-2 border-t border-ink/20 sm:inset-x-10 sm:h-26 sm:grid-cols-[1fr_auto_1fr] lg:inset-x-13">
              <span className={`flex items-center gap-2 text-[#514c54] font-mono text-xs uppercase tracking-[0.12em] sm:gap-2.5 sm:text-sm sm:tracking-[0.13em]`}><span className="size-1.5 rounded-full bg-[#c42923]" />REC<span className="hidden sm:inline"> / 01</span></span>
              <button ref={start} tabIndex={parked ? -1 : 0} onClick={() => scrollTo(true)} className={`group relative z-1 flex min-h-11 items-center gap-2 justify-self-center px-1 text-left font-mono text-xs uppercase tracking-[0.12em] active:scale-97 sm:gap-3 sm:text-sm sm:tracking-[0.13em]`}>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-violet text-ink transition-colors group-hover:bg-ink group-hover:text-white sm:size-11"><Arrow /></span>
                <span>{opening.enter}</span>
              </button>
              <span className={`justify-self-end text-right tabular-nums text-[#514c54] font-mono text-xs uppercase tracking-[0.12em] sm:text-sm sm:tracking-[0.13em]`}><span className="hidden sm:inline">00:</span>00:00:00</span>
            </div>
          </div>
        </section>
        <Scenes />
        {!intro && scrolled && <a href="#booking" className={`fixed right-4 bottom-4 z-15 inline-flex min-h-11 items-center gap-2 rounded-full border border-ink bg-ink px-4 text-bone shadow-lg transition-opacity hover:bg-violet hover:text-ink sm:right-8 sm:bottom-7 ${mono}`}>Book a shoot <Arrow diagonal /></a>}
      </main>
      {intro && <Splash skip={() => finish(true)} />}
      <dialog ref={menu} id="opening-menu" aria-labelledby="menu-heading" onClose={() => menuTrigger.current?.focus()} className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-auto bg-bone/95 p-5 text-ink backdrop-blur-xl open:motion-safe:animate-[iris-in_.85s_var(--shot-ease)_both] sm:p-12" style={{ '--shot-ease': shotEase } as React.CSSProperties}>
        <div className="mx-auto flex min-h-full max-w-[1550px] flex-col">
          <div className="flex items-center justify-between border-b border-ink/25 pb-5"><Mark className="text-4xl" /><button autoFocus onClick={() => menu.current?.close()} className={`min-h-11 rounded-full border border-ink/35 px-4 hover:border-violet active:scale-97 ${mono}`}>{opening.close} ×</button></div>
          <div className="my-auto grid gap-12 py-9 lg:grid-cols-[1fr_.75fr]">
            <div><p id="menu-heading" className={`mb-5 text-[#5134b6] ${mono}`}>{opening.index}</p>
              {chapters.map(([id, label], i) => <a key={id} href={`#${id}`} onFocus={() => setMenuImage(i)} onMouseEnter={() => setMenuImage(i)} onClick={() => menu.current?.close()} className="flex min-h-12 items-center gap-4 border-b border-ink/20 py-2 font-display text-[clamp(1.8rem,4.2vw,4rem)] uppercase leading-none hover:text-[#5134b6]"><span className={`text-[#5134b6] ${mono}`}>{String(i + 1).padStart(2, '0')}</span>{label}</a>)}
              <div className={`mt-5 flex flex-wrap gap-x-5 gap-y-2 ${mono}`}><button className="min-h-11 underline" onClick={replay}>{opening.replay}</button><Link className="inline-flex min-h-11 items-center underline" to="/gallery">Client gallery</Link><Link className="inline-flex min-h-11 items-center underline" to={`/work/${projects[(menuImage + 2) % projects.length].slug}`} onClick={() => menu.current?.close()}>Surprise me ↗</Link></div>
            </div><img src={projects[menuImage % projects.length].image} alt="" className="hidden h-full max-h-[58vh] w-full bg-[#dbd0fa] object-cover lg:block" />
          </div>
        </div>
      </dialog>
      <dialog ref={search} aria-label="Search the studio" className="m-auto max-h-[80svh] w-[min(92vw,570px)] bg-bone/95 p-6 text-ink backdrop:bg-ink/65">
        <div className="mb-4 flex items-center justify-between gap-4"><h2 className="font-display text-3xl uppercase">Find a scene</h2><button className="size-11 rounded-full border" onClick={() => search.current?.close()} aria-label="Close search">×</button></div>
        <input autoFocus className="min-h-12 w-full border border-ink/45 bg-white px-3" aria-label="Search scenes or projects" placeholder="Try ‘fashion’ or ‘studio’" value={query} onChange={e => setQuery(e.target.value)} />
        <div className="mt-3">{[...chapters.map(([id, title]) => ({ title, to: `#${id}` })), ...projects.map(p => ({ title: p.name, to: `/work/${p.slug}` }))].filter(x => x.title.toLowerCase().includes(query.trim().toLowerCase())).map(x => x.to.startsWith('#') ? <a key={x.to} href={x.to} onClick={() => search.current?.close()} className="flex min-h-11 items-center border-b border-ink/20 hover:underline">{x.title} ↘</a> : <Link key={x.to} className="flex min-h-11 items-center border-b border-ink/20 hover:underline" to={x.to}>{x.title} ↗</Link>)}{query.trim() && ![...chapters.map(x => x[1]), ...projects.map(x => x.name)].some(x => x.toLowerCase().includes(query.trim().toLowerCase())) && <p className="py-4">No matching scenes or projects.</p>}</div>
      </dialog>
    </div>
  )
}

const router = createBrowserRouter([
  { path: '/', Component: Home }, { path: '/work/:slug', Component: Project },
  { path: '/gallery', Component: ClientGallery }, { path: '/event/:code', Component: ClientGallery },
  { path: '/admin-preview', Component: Admin }, { path: '*', Component: Missing },
])

export default function App() { return <><RouterProvider router={router} /><SoundControl /></> }

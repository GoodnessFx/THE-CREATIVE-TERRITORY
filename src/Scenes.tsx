import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { Link } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { contact, faq, media, projects, studioGear } from './content/studio'
import { opening } from './content/opening'
import { ArrowUp, button, darkButton, Dialog, SceneHeading, shell, Shot, tag, useSession } from './StudioUI'
import { Booking } from './Workflow'

gsap.registerPlugin(ScrollTrigger)
const rhythm = 'scroll-mt-25 py-22 sm:py-32'

function Reel() {
  const [play, setPlay] = useState(false)
  const [broken, setBroken] = useState(false)
  return <section id="showreel" className={`${shell} ${rhythm}`}>
    <SceneHeading n="02" tagLine="The moving image" title="Press play." copy="A short motion study in light and color. Studio showreel footage has not been supplied." />
    <div className="relative isolate grid aspect-[4/3] place-items-center overflow-hidden bg-ink sm:aspect-video">
      <Shot src={media.reels[0]} className="absolute inset-0 -z-10 size-full object-cover" />
      <motion.div initial={false} whileInView={{ scaleY: 1 }} className="pointer-events-none absolute inset-x-0 top-0 h-[8%] origin-top scale-y-0 bg-ink transition-transform" />
      <motion.div initial={false} whileInView={{ scaleY: 1 }} className="pointer-events-none absolute inset-x-0 bottom-0 h-[8%] origin-bottom scale-y-0 bg-ink transition-transform" />
      <button onClick={() => { setBroken(false); setPlay(true) }} className="grid size-24 place-items-center rounded-full border border-white bg-ink/85 text-bone transition hover:scale-105 hover:bg-violet hover:text-ink active:scale-97 sm:size-32" aria-label="Play concept reel"><span aria-hidden="true" className="text-3xl">▶</span></button>
      <span className={`${tag} absolute bottom-5 left-5 bg-ink px-3 py-2 text-bone`}>Concept reel / 00:05</span>
    </div>
    {play && <Dialog title="Concept reel" close={() => setPlay(false)} wide>{broken ? <p>This demo video could not load.</p> : <video onError={() => setBroken(true)} controls autoPlay muted playsInline poster={media.reels[0]} src={media.reel} className="aspect-video w-full bg-ink" />}<p className="mt-3 text-sm">An animated study made from concept stills. No audio.</p></Dialog>}
  </section>
}

function Manifesto() {
  const box = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce || !box.current) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: box.current, start: 'top 70%', end: 'bottom 80%', scrub: true } })
      tl.fromTo('[data-word]', { opacity: .24 }, { opacity: 1, stagger: .12, ease: 'none' }, 0)
      tl.fromTo('[data-pill]', { width: 0, opacity: 0 }, { width: 'clamp(44px,11vw,140px)', opacity: 1, stagger: .5 }, .15)
    }, box)
    return () => ctx.revert()
  }, [reduce])
  return <section ref={box} id="manifesto" className="min-h-[110svh] bg-[#eae1fc] px-5 py-20 sm:px-10">
    <div className="sticky top-[28svh] mx-auto max-w-[1080px] text-center sm:top-[23svh]"><p className={`${tag} mb-6 text-[#5134b6] sm:mb-8`}>Scene 03 / A way of seeing</p>
      <h2 className="font-display text-[clamp(2.55rem,11vw,8.5rem)] uppercase leading-[1.04]">
        <span className="block">
          {['We', 'make', 'images'].map(w => <span key={w}><span data-word>{w}</span>{' '}</span>)}
        </span>
        <span className="block">
          <span data-pill className="mr-2 inline-block h-[.52em] w-[clamp(44px,11vw,140px)] overflow-hidden rounded-full align-[.06em] sm:mr-3"><Shot src={media.reels[0]} className="size-full object-cover" /></span>
          {['that', 'feel', 'like'].map(w => <span key={w}><span data-word>{w}</span>{' '}</span>)}
        </span>
        <span className="block">
          <span data-pill className="mr-2 inline-block h-[.52em] w-[clamp(44px,11vw,140px)] overflow-hidden rounded-full align-[.06em] sm:mr-3"><Shot src={media.reels[1]} className="size-full object-cover" /></span>
          <span data-word>something.</span>
        </span>
      </h2>
    </div>
  </section>
}

function Territories() {
  const area = useRef<HTMLElement>(null)
  const row = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = row.current
    if (!el || reduce) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px) and (pointer: fine)', () => {
      const distance = () => Math.max(0, el.scrollWidth - el.clientWidth)
      const tween = gsap.to(el.querySelector('[data-track]'), { x: () => -distance(), ease: 'none', scrollTrigger: {
        trigger: area.current, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: true, invalidateOnRefresh: true,
        onUpdate: s => setIndex(Math.round(s.progress * (projects.length - 1))),
      } })
      return () => { tween.scrollTrigger?.kill(); tween.kill() }
    })
    return () => mm.revert()
  }, [reduce])
  return <section ref={area} id="territories" className={`${shell} scroll-mt-0 pt-20 pb-16 sm:pt-25`}>
    <SceneHeading n="04" tagLine="Six ways to tell a story" title="The territories." copy="From intimate portraits to full-scale productions. Choose your frame." />
    <div ref={row} onScroll={e => { const el = e.currentTarget; if (el.scrollLeft || index) setIndex(Math.min(projects.length - 1, Math.round(el.scrollLeft / ((el.firstElementChild?.firstElementChild?.clientWidth ?? 1) + 16)))) }} className="snap-x snap-mandatory overflow-x-auto overscroll-x-contain pb-4 [scrollbar-color:#8b6cff_transparent] min-[900px]:pointer-fine:motion-safe:overflow-hidden" tabIndex={0} aria-label="Territories, horizontal list">
      <div data-track className="flex w-max gap-4">
        {projects.map((p, i) => <Link key={p.slug} to={`/work/${p.slug}`} onFocus={() => setIndex(i)} onMouseEnter={() => setIndex(i)} className="group relative block w-[min(78vw,350px)] shrink-0 snap-start overflow-hidden sm:w-[min(46vw,350px)]">
          <div className="aspect-[4/4.2] overflow-hidden bg-[#ded3f4]"><Shot src={p.image} alt={`${p.name} concept`} className={`size-full object-cover transition duration-700 group-hover:scale-105 ${index === i ? '' : 'grayscale group-focus:grayscale-0'}`} /></div>
          <div className="flex min-h-14 items-center justify-between gap-3 border-b border-ink/25"><span className={tag}>{p.number} / {p.name}</span><ArrowUp /></div>
        </Link>)}
      </div>
    </div>
  </section>
}

function Films() {
  const reduce = useReducedMotion()
  const [hovered, setHovered] = useState('')
  useEffect(() => {
    if (!hovered) return
    const reset = () => { if (document.hidden) setHovered('') }
    document.addEventListener('visibilitychange', reset)
    return () => document.removeEventListener('visibilitychange', reset)
  }, [hovered])
  return <section id="films" className={`bg-white ${rhythm}`}><div className={shell}>
    <SceneHeading n="05" tagLine="The poster wall" title="Featured films." copy="Selected visual treatments from @thecreativeterritory. Tap any frame to explore." />
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[projects[3], projects[1], projects[5]].map(p => <Link key={p.slug} to={`/work/${p.slug}`} className="group relative isolate block aspect-[4/5] overflow-hidden bg-ink text-bone transition-transform duration-500 motion-safe:hover:[transform:perspective(1000px)_rotateX(4deg)_rotateY(-5deg)]" onPointerEnter={e => { if (!reduce && e.pointerType === 'mouse') setHovered(p.slug) }} onPointerLeave={() => setHovered('')}>
      <Shot src={p.image} className="absolute inset-0 -z-20 size-full object-cover" />
      {hovered === p.slug && <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_top_right,#eee6ff88,transparent_60%)] motion-safe:animate-[reveal_.65s_.2s_both]" />}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/10 to-transparent" />
      <div className="absolute inset-x-5 bottom-5"><p className={`${tag} mb-2`}>{p.name} / {p.number}</p><h3 className="font-display text-[clamp(2rem,4.7vw,5rem)] leading-[.94] uppercase">{p.title}</h3></div>
      <span className="absolute top-5 right-5 grid size-11 place-items-center rounded-full bg-ink text-white"><ArrowUp /></span>
    </Link>)}</div>
  </div></section>
}

function Darkroom() {
  const [developed, setDeveloped] = useState<string[]>([])
  const [started, setStarted] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const reduce = useReducedMotion()
  const reveal = (slug: string) => { setStarted(true); setDeveloped(v => v.includes(slug) ? v : [...v, slug]) }
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return <motion.section id="darkroom" initial={false} whileInView={{ backgroundColor: '#390c15' }} transition={{ duration: reduce ? 0 : .8 }} className={`bg-[#1a0b10] text-bone ${rhythm}`} onViewportEnter={() => setStarted(true)}>
    <div className={shell}><SceneHeading n="06" tagLine="Safelight on" title="The darkroom." copy="Pass the cursor over a print, press and hold, or use the keyboard to develop it." />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-6">{[projects[0], projects[2], projects[4]].map(p => <button key={p.slug} aria-label={`Develop ${p.name} print`} aria-pressed={developed.includes(p.slug)} onPointerEnter={e => { if(e.pointerType==='mouse') reveal(p.slug) }} onPointerDown={() => { timer.current = window.setTimeout(() => reveal(p.slug), 330) }} onPointerUp={() => window.clearTimeout(timer.current)} onPointerCancel={() => window.clearTimeout(timer.current)} onClick={e => { if (e.detail === 0) reveal(p.slug) }} className="group relative isolate aspect-[4/5] overflow-hidden border border-white/25 bg-ink text-left last:col-span-2 last:aspect-[16/10] active:scale-97 sm:last:col-span-1 sm:last:aspect-[4/5]">
        <Shot src={p.image} className={`absolute inset-0 -z-10 size-full object-cover transition-opacity duration-[1700ms] ${developed.includes(p.slug) ? 'opacity-100' : 'opacity-0'}`} />
        <span className={`${tag} absolute inset-x-0 bottom-0 bg-ink/85 p-3`}>{developed.includes(p.slug) ? p.name : `Print ${p.number}`}</span>
        {!developed.includes(p.slug) && <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-2xl text-[#f4a7a4]">+</span>}
      </button>)}</div>
      <div className="mt-4 flex items-center justify-between gap-4"><p aria-live="polite" className={tag}>{started ? `${developed.length} / 3 prints developed` : 'Print tray'}</p><button className={`${tag} min-h-11 underline`} onClick={() => setDeveloped([])}>Reset prints</button></div>
    </div>
  </motion.section>
}

function Grade() {
  const [value, setValue] = useState(50)
  const [grade, setGrade] = useState('Violet')
  const demo = useRef(false)
  const slider = useRef<HTMLInputElement>(null)
  const reduce = useReducedMotion()
  const gradeFilter = grade === 'Violet' ? 'saturate(1.35) contrast(1.1)' : 'sepia(.29) saturate(1.48) contrast(1.18)'
  return <section id="grade" className={`${shell} ${rhythm}`}>
    <SceneHeading n="07" tagLine="Color grading study" title="Raw vs. territory." copy="Drag the divider or use the arrow keys. Both looks are simulations applied to a concept still, not camera RAW." />
    <motion.div onViewportEnter={() => {
      if (demo.current || reduce || document.hidden) return
      demo.current = true
      const state = { value: 20 }
      gsap.to(state, { value: 80, duration: 1.35, ease: 'power2.inOut', onUpdate: () => { if (slider.current?.dataset.used === '1') gsap.killTweensOf(state); else setValue(Math.round(state.value)) } })
    }} className="relative isolate aspect-[5/4] overflow-hidden bg-[#dfcceb] sm:aspect-video">
      <Shot src={media.spotlight} className="absolute inset-0 -z-20 size-full object-cover [filter:saturate(.35)_contrast(.8)]" />
      <div className="absolute inset-0 -z-10" style={{ clipPath: `inset(0 0 0 ${value}%)`, filter: gradeFilter }}><Shot src={media.spotlight} className="size-full object-cover" /></div>
      <span className={`${tag} absolute top-4 left-4 bg-ink px-3 py-2 text-bone`}>Flat look</span><span className={`${tag} absolute top-4 right-4 bg-ink px-3 py-2 text-bone`}>Graded</span>
      <div aria-hidden="true" style={{ left: `${value}%` }} className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-white"><span className="absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full bg-white text-xl">↔</span></div>
      <input ref={slider} type="range" min="0" max="100" value={value} aria-label="Before and after grading divider" onPointerDown={e => e.currentTarget.dataset.used = '1'} onChange={e => { e.currentTarget.dataset.used = '1'; setValue(+e.target.value) }} className="absolute inset-0 size-full cursor-ew-resize appearance-none bg-transparent outline-offset-[-4px] [&::-webkit-slider-thumb]:size-11 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:size-11 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent" />
    </motion.div>
    <div className="mt-4 flex flex-wrap items-center gap-2">{['Violet', 'Amber'].map(g => <button key={g} onClick={() => setGrade(g)} aria-pressed={grade === g} className={grade === g ? darkButton : button}>{g}</button>)}<output className={`${tag} ml-auto`}>{value}% flat</output></div>
  </section>
}

function Studio() {
  const [gear, setGear] = useState<number | null>(null)
  const reduce = useReducedMotion()
  return <section id="studio" className={`bg-white ${rhythm}`}><div className={shell}>
    <SceneHeading n="08" tagLine="On set / Lagos" title="The studio." copy="Explore a concept layout. Gear inventory, rates and studio availability have not been published." />
    <div className="relative isolate aspect-[5/4] overflow-hidden bg-[#e1d8d0] sm:aspect-[16/9]">
      <motion.div className="absolute inset-0 -z-10" initial={reduce ? false : { scale: 1.04 }} whileInView={{ scale: 1 }} transition={{ duration: reduce ? 0 : 1.2 }}><Shot src={media.studio} alt="Concept layout of a photography studio with lights and a camera" className="size-full object-cover" /></motion.div>
      {studioGear.map((g, i) => <motion.button key={g.label} initial={{ opacity: 1 }} whileInView={reduce ? {} : { scale: [1, 1.12, 1] }} viewport={{ once: true }} transition={{ delay: i * .18 }} aria-label={g.label} onClick={() => setGear(i)} style={{ left: `${g.x}%`, top: `${g.y}%` }} className="absolute grid size-11 -translate-1/2 place-items-center rounded-full border border-white bg-violet text-xl text-ink shadow-lg hover:bg-white active:scale-97">+</motion.button>)}
      <p className={`${tag} absolute bottom-4 left-4 bg-ink px-3 py-2 text-bone`}>Illustrative studio layout</p>
    </div>
    {gear !== null && <Dialog title={studioGear[gear].label} close={() => setGear(null)}><p>{studioGear[gear].detail}</p><p className="mt-3 font-medium">Availability and rate: on request.</p><a href="#booking" onClick={() => setGear(null)} className={`${darkButton} mt-5`}>Plan a shoot <ArrowUp /></a></Dialog>}
  </div></section>
}

function Gallery({ board, toggle }: { board: string[]; toggle: (slug: string) => void }) {
  const [selected, setSelected] = useState<number | null>(null)
  const [onlySaved, setOnlySaved] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; left: number; top: number; moved: boolean; vx: number; vy: number; time: number } | null>(null)
  const block = useRef(false)
  const reduce = useReducedMotion()
  const list = onlySaved ? projects.filter(p => board.includes(p.slug)) : projects
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || !scroller.current) return
    const dx = d.x - e.clientX, dy = d.y - e.clientY
    if (Math.abs(dx) + Math.abs(dy) > 6 && !d.moved) { d.moved = true; e.currentTarget.setPointerCapture(d.id) }
    if (!d.moved) return
    const dt = Math.max(8, performance.now() - d.time)
    d.vx = (d.left + dx - scroller.current.scrollLeft) / dt
    d.vy = (d.top + dy - scroller.current.scrollTop) / dt
    d.time = performance.now()
    scroller.current.scrollLeft = d.left + dx; scroller.current.scrollTop = d.top + dy
  }
  return <section id="gallery" className={`${shell} ${rhythm}`}>
    <SceneHeading n="09" tagLine="Visual research" title="Into the archive." copy="Drag to explore. Open a photograph and save it to the mood board for your shoot." />
    <div className="mb-4 flex flex-wrap gap-2"><button onClick={() => setOnlySaved(false)} className={onlySaved ? button : darkButton} aria-pressed={!onlySaved}>All frames</button><button onClick={() => setOnlySaved(true)} className={onlySaved ? darkButton : button} aria-pressed={onlySaved}>Mood board ({board.length})</button></div>
    {list.length ? <div ref={scroller} tabIndex={0} aria-label="Scrollable image archive" data-lenis-prevent className="h-[min(70svh,660px)] cursor-grab overflow-auto overscroll-contain border border-ink/20 bg-[#ece5dc] p-5 active:cursor-grabbing"
      onPointerDown={e => { block.current = false; if (e.pointerType !== 'mouse' || e.button !== 0) return; drag.current = { id:e.pointerId,x:e.clientX,y:e.clientY,left:e.currentTarget.scrollLeft,top:e.currentTarget.scrollTop,moved:false,vx:0,vy:0,time:performance.now() } }}
      onPointerMove={move} onPointerCancel={() => { drag.current = null }}
      onPointerUp={e => { const d = drag.current; drag.current = null; if (!d?.moved) return; block.current = true; if (!reduce && performance.now() - d.time < 120) e.currentTarget.scrollTo({ left: e.currentTarget.scrollLeft + d.vx * 135, top: e.currentTarget.scrollTop + d.vy * 135, behavior: 'smooth' }); window.setTimeout(() => block.current = false, 80) }}>
      <div className="grid w-max grid-cols-3 items-center gap-5 p-3 sm:gap-10 sm:p-12">{list.map((p, i) => <button key={p.slug} onClick={() => { if(!block.current) setSelected(projects.indexOf(p)) }} className={`group w-[min(62vw,430px)] text-left ${i % 2 ? 'sm:translate-y-8' : ''}`}>
        <Shot src={p.image} alt={`${p.name}, concept frame`} className="aspect-[4/3] w-full object-cover transition group-hover:brightness-110" /><span className={`${tag} flex min-h-11 items-center justify-between`}>{p.name}<span>{board.includes(p.slug) ? '✓' : '↗'}</span></span>
      </button>)}</div>
    </div> : <p className="border border-ink/25 p-6">No frames saved. Choose “All frames” to start a mood board.</p>}
    {selected !== null && <Dialog title={projects[selected].name} close={() => setSelected(null)} wide>
      <Shot src={projects[selected].image} alt={`${projects[selected].name} concept`} className="mx-auto max-h-[55svh] w-full object-contain" />
      <div className="mt-4 flex flex-wrap justify-between gap-2"><button className={button} onClick={() => setSelected((selected + projects.length - 1) % projects.length)}>← Previous</button><button className={darkButton} aria-pressed={board.includes(projects[selected].slug)} onClick={() => toggle(projects[selected].slug)}>{board.includes(projects[selected].slug) ? 'Remove from board' : 'Save to mood board'}</button><button className={button} onClick={() => setSelected((selected + 1) % projects.length)}>Next →</button></div>
    </Dialog>}
  </section>
}

function Reviews() {
  const [active, setActive] = useState(0)
  const reduce = useReducedMotion()
  return <section id="reviews" className={`bg-[#eae1fc] ${rhythm}`}><div className={shell}>
    <SceneHeading n="11" tagLine="Client playback" title="In their words." copy="Test the swipeable review stack. No testimonials or review videos have been supplied." />
    <div className="relative mx-auto mb-5 grid aspect-[3/4] max-w-[275px] place-items-center">
      <div className="absolute inset-2 rotate-8 border border-ink/45 bg-[#d6c4f6]" /><div className="absolute inset-1 -rotate-6 border border-ink/45 bg-white" />
      <motion.div key={active} drag={reduce ? false : 'x'} dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, info) => { if(Math.abs(info.offset.x) > 42 || Math.abs(info.velocity.x) > 320) setActive((active + 1) % 3) }} initial={reduce ? false : { opacity: .7, scale: .96 }} animate={{ opacity:1, scale:1 }} className="absolute inset-0 grid touch-pan-y content-between border border-ink bg-bone p-5">
        <p className={tag}>Review slot / 0{active + 1}</p><p className="font-display text-4xl uppercase">Awaiting<br />footage.</p><p className="text-sm">Layout preview only</p>
      </motion.div>
    </div>
    <div className="flex justify-center gap-2"><button className={button} onClick={() => setActive((active + 2) % 3)}>← Previous</button><button className={button} onClick={() => setActive((active + 1) % 3)}>Next →</button></div>
  </div></section>
}

function Director() {
  const reduce = useReducedMotion()
  return <section id="director" className={`${shell} ${rhythm}`}>
    <SceneHeading n="12" tagLine="Behind the camera" title="Meet Adex." copy="Adéyẹmí Gbàdàmósí (Adex) directs The Creative Territory, an independent photo and film studio based in Lagos, Nigeria." />
    <div className="grid gap-8 md:grid-cols-[.9fr_1.1fr]">
      <motion.div initial={reduce ? false : { clipPath: 'circle(12% at 50% 48%)' }} whileInView={{ clipPath: 'circle(80% at 50% 48%)' }} viewport={{ once: true }} transition={{ duration: reduce ? 0 : .9 }} className="relative aspect-[5/4] overflow-hidden bg-ink text-bone">
        <Shot src={media.director} alt="The Creative Territory editorial portrait" className="size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-ink/85 via-transparent to-transparent" />
        <p className="absolute inset-x-5 bottom-5 font-display text-3xl leading-none uppercase sm:text-5xl">Adex<span className="text-violet">.</span><span className={`${tag} mt-2 block text-bone/85`}>Director · @thecreativeterritory</span></p>
      </motion.div>
      <div className="relative self-center pl-7">
        <motion.div initial={reduce ? false : { scaleY:0 }} whileInView={{ scaleY:1 }} viewport={{ once:true }} transition={{ duration: reduce ? 0 : 1 }} className="absolute inset-y-0 left-0 w-px origin-top bg-[#5134b6]" />
        <div className="relative border-b border-ink/20 py-5"><span className="absolute top-6 -left-[31px] size-2 rounded-full bg-[#5134b6]" /><p className={`${tag} mb-2 text-[#5134b6]`}>01 / Studio</p><p>The Creative Territory (fka Hardeckxpro) — Portraits, weddings, lifestyle &amp; film.</p></div>
        <div className="relative border-b border-ink/20 py-5"><span className="absolute top-6 -left-[31px] size-2 rounded-full bg-[#5134b6]" /><p className={`${tag} mb-2 text-[#5134b6]`}>02 / Ecosystem</p><p>Studio space <a className="underline hover:text-[#5134b6]" href={contact.studioInstagram} target="_blank" rel="noreferrer">@tctspacelagos</a> · Film <a className="underline hover:text-[#5134b6]" href={contact.filmsInstagram} target="_blank" rel="noreferrer">@tctfilms</a> · Headshots <a className="underline hover:text-[#5134b6]" href={contact.headshotInstagram} target="_blank" rel="noreferrer">@headshotglobe</a></p></div>
        <div className="relative border-b border-ink/20 py-5"><span className="absolute top-6 -left-[31px] size-2 rounded-full bg-[#5134b6]" /><p className={`${tag} mb-2 text-[#5134b6]`}>03 / Direct</p><p><a className="underline hover:text-[#5134b6]" href={`mailto:${contact.email}`}>{contact.email}</a> · Lagos, Nigeria</p></div>
      </div>
    </div>
  </section>
}

function FAQ() {
  const [open, setOpen] = useState(-1)
  return <section id="faq" className={`bg-white ${rhythm}`}><div className={shell}>
    <SceneHeading n="13" tagLine="Production notes" title="Before we roll." />
    <div className="mx-auto max-w-[980px] border-t border-ink/25">{faq.map(([question, answer], i) => <div key={question} className="border-b border-ink/25">
      <h3><button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} aria-controls={`answer-${i}`} className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left text-lg font-medium sm:text-2xl">{question}<span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full bg-bone transition-transform ${open === i ? 'rotate-45' : ''}`}>+</span></button></h3>
      <motion.div id={`answer-${i}`} initial={false} animate={{ height:open === i ? 'auto' : 0, opacity:open === i ? 1 : 0 }} aria-hidden={open !== i} className="overflow-hidden"><p className="max-w-[68ch] pb-6 text-base leading-relaxed">{answer}</p></motion.div>
    </div>)}</div>
  </div></section>
}

function Credits() {
  const reduce = useReducedMotion()
  return <footer id="credits" className="scroll-mt-20 bg-bone pt-20 pb-26 sm:pt-30"><div className={shell}>
    <div className={`${tag} flex justify-between border-t border-ink/25 pt-4`}><span>Scene 14 / End credits</span><span>Lagos, NG</span></div>
    <motion.h2 initial={reduce ? false : { y:28, opacity:0 }} whileInView={{ y:0, opacity:1 }} viewport={{ once:true }} className="my-12 bg-cover bg-center bg-clip-text text-center font-display text-[clamp(3.2rem,17.5vw,18.5rem)] leading-[.92] tracking-tight text-transparent" style={{ backgroundColor:'#39216e', backgroundImage:`url(${media.reels[1]})` }}>LET’S ROLL.</motion.h2>
    <div className="grid gap-6 border-y border-ink/25 py-7 sm:grid-cols-3">
      <p className={tag}>Directed by Adex<br /><span className="mt-2 block normal-case">The Creative Territory</span><a className="mt-2 inline-block normal-case underline hover:text-[#5134b6]" href={`mailto:${contact.email}`}>{contact.email}</a></p>
      <div className="flex flex-col items-start">
        <a className={`${tag} inline-flex min-h-11 items-center underline`} href={contact.instagram} target="_blank" rel="noreferrer">{opening.social} ↗</a>
        {contact.whatsapp && <a className={`${tag} inline-flex min-h-11 items-center underline`} href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp ↗</a>}
        <a className={`${tag} inline-flex min-h-11 items-center underline`} href={contact.map} target="_blank" rel="noreferrer">Lagos, Nigeria ↗</a>
      </div>
      <div className="flex flex-wrap items-start gap-2"><Link className={button} to="/gallery">Galleries</Link><Link className={button} to="/admin-preview">Admin preview</Link></div>
    </div>
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4"><p className="font-display text-4xl">TCT<span className="text-[#5134b6]">.</span></p><p className={tag}>© {new Date().getFullYear()} The Creative Territory</p></div>
  </div></footer>
}

export function Scenes() {
  const [board, setBoard] = useSession<string[]>('moodboard', [])
  const toggle = (slug: string) => setBoard(b => b.includes(slug) ? b.filter(x => x !== slug) : [...b, slug])
  return <><Reel /><Manifesto /><Territories /><Films /><Darkroom /><Grade /><Studio /><Gallery board={board} toggle={toggle} /><Booking board={board} /><Reviews /><Director /><FAQ /><Credits /></>
}

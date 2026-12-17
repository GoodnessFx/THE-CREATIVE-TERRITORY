import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { contact, media, projects, publishedRates, steps } from './content/studio'
import { ArrowUp, button, darkButton, Dialog, downloadText, input, SceneHeading, shell, Shot, tag, useSession } from './StudioUI'

type Brief = { id: string; choices: string[]; date: string; notes: string; board: string[]; gift: boolean }
type LocalSettings = { blocked: string[]; notes: Record<string, string>; galleryName: string }
const defaults: LocalSettings = { blocked: [], notes: {}, galleryName: 'The sample gallery' }
const stepLabels = ['Type', 'Location', 'Hours', 'Crew', 'Extras']
const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` }
const briefText = (entry: Brief) => [
  `THE CREATIVE TERRITORY / ${entry.gift ? 'GIFT REQUEST' : 'SHOOT BRIEF'}`, 'Draft only. No date is reserved and no payment has been made.',
  ...entry.choices.map((value, i) => `${stepLabels[i]}: ${value}`), `Preferred date: ${entry.date || 'To be confirmed'}`,
  `Mood board: ${entry.board.map(s => projects.find(p => p.slug === s)?.name ?? s).join(', ') || 'None'}`, `Notes: ${entry.notes || 'None'}`,
].join('\n')

export function Booking({ board }: { board: string[] }) {
  const [step, setStep] = useState(0)
  const [choices, setChoices] = useSession<string[]>('choices', [])
  const [briefs, setBriefs] = useSession<Brief[]>('briefs', [])
  const [settings] = useSession('admin-settings', defaults)
  const [date, setDate] = useState('')
  const [notes, setNotes] = useState('')
  const [gift, setGift] = useState(false)
  const [saved, setSaved] = useState<Brief | null>(null)
  const [boardOn, setBoardOn] = useState(true)
  const valid = steps.every((item, i) => item.options.includes(choices[i]))
  const blocked = settings.blocked.includes(date) || (!!date && date < localToday())
  const total = choices.length === steps.length && choices.every(choice => choice in publishedRates) ? choices.reduce((sum, choice) => sum + publishedRates[choice], 0) : null
  return <section id="booking" className="scroll-mt-20 bg-[#eae1fc] py-22 sm:py-32"><div className={shell}>
    <SceneHeading n="10" tagLine="Pre-production / Draft" title="Build your shoot." copy="Put the essentials on the slate. Your selections stay in this browser session; no date, deposit or gift purchase is confirmed." />
    <div className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
      <div className="border border-ink/25 bg-white p-5 sm:p-8">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-ink/20 pb-4"><span className={tag}>Step {step + 1} / 6</span><button onClick={() => { setGift(!gift); setSaved(null) }} aria-pressed={gift} className={gift ? darkButton : button}>{gift ? 'Gift mode ✓' : 'Gift a shoot'}</button></div>
        {step < steps.length ? <fieldset>
          <legend className="mb-5 font-display text-[clamp(2rem,5vw,4rem)] leading-none uppercase">{steps[step].title}</legend>
          <div className="grid gap-2 sm:grid-cols-2">{steps[step].options.map(option => <label key={option} className={`flex min-h-12 cursor-pointer items-center gap-3 border border-ink/25 p-3 ${choices[step] === option ? 'bg-[#eae1fc]' : 'hover:bg-bone'}`}><input type="radio" name={`shoot-${step}`} value={option} checked={choices[step] === option} onChange={() => { setChoices(prev => { const next = [...prev]; next[step] = option; return next }); setSaved(null) }} className="size-5 shrink-0 accent-[#5134b6]" />{option}</label>)}</div>
        </fieldset> : <form id="shoot-brief" onSubmit={e => {
          e.preventDefault(); if (!valid || blocked) return
          const entry = { id: crypto.randomUUID(), choices, date, notes: notes.trim(), board: boardOn ? board : [], gift }
          setBriefs([entry, ...briefs]); setSaved(entry)
        }}>
          <h3 className="mb-5 font-display text-[clamp(2rem,5vw,4rem)] leading-none uppercase">Check the slate.</h3>
          <label className="mb-3 block text-sm font-medium">Preferred date (optional)<input type="date" min={localToday()} value={date} onChange={e => {setDate(e.target.value);setSaved(null)}} className={`${input} mt-2`} /></label>
          {blocked && <p className="mb-3 text-sm font-medium text-[#992321]" role="alert">That date is unavailable in this preview. Choose another date.</p>}
          <label className="block text-sm font-medium">{gift ? 'Gift message and notes' : 'Production notes'}<textarea rows={3} maxLength={700} value={notes} onChange={e => {setNotes(e.target.value);setSaved(null)}} className={`${input} mt-2`} placeholder="Tell us about the shoot." /></label>
          <label className="mt-3 flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={boardOn} onChange={e => {setBoardOn(e.target.checked);setSaved(null)}} className="size-5 accent-[#5134b6]" /> Include mood board ({board.length} frames)</label>
        </form>}
        <div className="mt-7 flex flex-wrap justify-between gap-2">
          <button onClick={() => setStep(step-1)} disabled={step===0} className={`${button} disabled:opacity-60`}>← Back</button>
          {step < steps.length ? <button onClick={() => setStep(step + 1)} disabled={!choices[step]} className={`${darkButton} disabled:opacity-60`}>Continue →</button> : <button type="submit" form="shoot-brief" disabled={!valid || blocked || !!saved} className={`${darkButton} disabled:opacity-60`}>{saved ? 'Draft saved ✓' : 'Save draft ↗'}</button>}
        </div>
        {saved && <div className="mt-5 border-t border-ink/25 pt-4" role="status"><p className="mb-3">Saved in this browser session. Send your brief directly to confirm dates and rates.</p><div className="flex flex-wrap gap-2"><button onClick={() => downloadText(briefText(saved), 'tct-shoot-brief.txt')} className={button}>Download brief</button><a className={darkButton} href={`mailto:${contact.email}?subject=${encodeURIComponent(`Shoot Brief: ${saved.choices[0] ?? 'The Creative Territory'}`)}&body=${encodeURIComponent(briefText(saved))}`}>Email brief ↗</a>{contact.whatsapp ? <a className={button} href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(briefText(saved))}`} target="_blank" rel="noreferrer">Send on WhatsApp ↗</a> : <a className={button} href={contact.instagram} target="_blank" rel="noreferrer">Instagram DM ↗</a>}</div></div>}
      </div>
      <aside className="self-start overflow-hidden bg-ink text-bone" aria-label="Shoot clapperboard">
        <div className={`h-8 border-b border-white/40 bg-[repeating-linear-gradient(135deg,#f4f1ea_0px,#f4f1ea_22px,#050505_22px,#050505_45px)] ${saved ? 'motion-safe:animate-[clap_.6s_both]' : ''}`} />
        <div className="p-5 sm:p-8"><div className="flex flex-wrap justify-between gap-2"><p className="font-display text-4xl uppercase">The slate.</p><span className={`${tag} text-[#d7c7ff]`}>{gift ? 'Gift request' : 'Shoot brief'}</span></div>
          <dl className="my-5 border-t border-white/25">{stepLabels.map((label,i) => <div key={label} className="grid min-h-11 grid-cols-[5.5rem_1fr] items-center gap-3 border-b border-white/25 py-2"><dt className={`${tag} text-[#d7c7ff]`}>{label}</dt><dd key={choices[i]} className="motion-safe:animate-[reveal_.35s_both]">{choices[i] ?? '—'}</dd></div>)}</dl>
          <p className={`${tag} mb-1 text-[#d7c7ff]`}>Estimated total / NGN</p><p className="font-display text-[clamp(2.1rem,4.5vw,4.5rem)] leading-none uppercase">{total === null ? 'Quote pending' : `₦${total.toLocaleString('en-NG')}`}</p>
          <p className="mt-3 text-sm leading-relaxed">No rates have been supplied. Online availability, gift purchases and Paystack deposits are not active.</p>
        </div>
      </aside>
    </div>
  </div></section>
}

function Inner({ marker, children }: { marker: string; children: ReactNode }) {
  useEffect(() => { window.scrollTo({ top:0, behavior:'instant' }) }, [])
  return <div className="min-h-svh bg-bone text-ink">
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 origin-top bg-ink motion-safe:animate-[shutter_.75s_cubic-bezier(.76,0,.24,1)_both] motion-reduce:hidden" />
    <header className="border-b border-ink/20 bg-bone"><div className={`${shell} flex min-h-20 items-center justify-between gap-3`}><Link to="/" aria-label="The Creative Territory home" className="flex min-h-11 items-center font-display text-4xl">TCT<span className="text-[#5134b6]">.</span></Link><span className={`${tag} text-right`}>{marker}</span><Link to="/" className={button}>Home ↗</Link></div></header>
    <main className={`${shell} py-12 sm:py-20`}>{children}</main>
  </div>
}

export function Project() {
  const { slug } = useParams()
  const [clip, setClip] = useState(false)
  const project = projects.find(p => p.slug === slug)
  useEffect(() => { window.scrollTo({ top:0, behavior:'instant' }); setClip(false) }, [slug])
  if (!project) return <Missing />
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  return <Inner marker={`Concept file / ${project.number}`}>
    <Link to="/#territories" className={`${tag} mb-6 inline-flex min-h-11 items-center underline`}>← The territories</Link>
    <div className="grid items-center gap-6 lg:grid-cols-[.85fr_1.15fr]">
      <div><p className={`${tag} mb-4 text-[#5134b6]`}>{project.name} / Visual treatment</p><h1 key={project.slug} className="mb-4 font-display text-[clamp(3.9rem,11vw,10rem)] uppercase leading-[.9] motion-safe:animate-[reveal_.8s_both]">{project.title}.</h1><p className="mb-5 max-w-[41ch] leading-relaxed">{project.description} This is a concept, not commissioned work.</p><button className={darkButton} onClick={() => setClip(true)}>Play studio motion study ▶</button></div>
      <Shot src={project.image} alt={`${project.name} visual treatment`} eager className="max-h-[70svh] w-full object-cover" />
    </div>
    <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-ink/25 pt-5"><Link className={button} to="/#booking">Build your shoot <ArrowUp /></Link><Link className={button} to={`/work/${next.slug}`}>Next: {next.name} <ArrowUp /></Link></div>
    {clip && <Dialog title="Studio motion study" close={() => setClip(false)} wide><video controls autoPlay muted playsInline poster={media.reels[0]} src={media.reel} className="w-full bg-ink" /><p className="mt-3 text-sm">A concept reel, not a project trailer.</p></Dialog>}
  </Inner>
}

export function ClientGallery() {
  const { code } = useParams()
  const [preview, setPreview] = useState(!!code)
  const [favs, setFavs] = useSession<string[]>('gallery-favourites', [])
  const [comments, setComments] = useSession<Record<string, string[]>>('gallery-comments', {})
  const [settings] = useSession('admin-settings', defaults)
  const [only, setOnly] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [qr, setQr] = useState('')
  const [qrError, setQrError] = useState(false)
  const eventPath = '/event/tct-demo'
  useEffect(() => {
    let mounted = true
    if (preview) import('qrcode').then(({ default: QRCode }) => QRCode.toDataURL(`${location.origin}${eventPath}`, { margin: 2, width: 256 })).then(url => { if (mounted) setQr(url) }).catch(() => { if (mounted) setQrError(true) })
    return () => { mounted = false }
  }, [preview])
  const item = projects.find(p => p.slug === selected)
  const list = only ? projects.filter(p => favs.includes(p.slug)) : projects
  if (code && code !== 'tct-demo') return <Missing />
  return <Inner marker={code ? 'Event gallery / Demo' : 'Client galleries / Preview'}>
    <h1 className="font-display text-[clamp(3rem,9vw,8rem)] leading-none uppercase">{preview ? code ? 'Guest gallery.' : settings.galleryName : 'Client galleries.'}</h1>
    <p className="mt-4 max-w-[58ch]">This demo contains concept images only. Password protection and private access are not active. Favourites and comments stay in this browser session.</p>
    {!preview ? <div className="mt-8 max-w-xl border border-ink/25 bg-white p-6"><p className={`${tag} mb-3 text-[#5134b6]`}>Private access / Not connected</p><p className="mb-5">Client sign-in isn’t available. Open the public sample to test favourites, comments and downloads.</p><button className={darkButton} onClick={() => setPreview(true)}>Open public sample <ArrowUp /></button></div> : <>
      <div className="my-7 flex flex-wrap gap-2"><button className={!only ? darkButton : button} aria-pressed={!only} onClick={() => setOnly(false)}>All frames</button><button className={only ? darkButton : button} aria-pressed={only} onClick={() => setOnly(true)}>Favourites ({favs.length})</button></div>
      {list.length ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{list.map(p => <button className="text-left" key={p.slug} onClick={() => {setSelected(p.slug);setNote('')}}><Shot src={p.image} alt={`${p.name} concept sample`} className="aspect-square w-full object-cover" /><span className={`${tag} flex min-h-11 items-center justify-between gap-2`}>{p.name}<span>{favs.includes(p.slug) ? '♥' : '↗'}</span></span></button>)}</div> : <p className="border border-ink/25 p-5">No favourites yet.</p>}
      <div className="mt-12 flex flex-wrap gap-5 border-t border-ink/25 pt-7">{qr && <img src={qr} alt="QR code to open the public TCT demo event gallery" width="144" height="144" />}<div><h2 className="font-display text-3xl uppercase">Guest access.</h2><p className="my-2">Share the public demo event gallery. No guest identity or private media is collected.</p>{qrError && <p>QR unavailable; use the link below instead.</p>}<Link className={button} to={eventPath}>Open event link <ArrowUp /></Link></div></div>
    </>}
    {item && <Dialog title={item.name} close={() => setSelected(null)} wide><Shot src={item.image} alt={`${item.name} concept sample`} className="mx-auto max-h-[45svh] w-full object-contain" /><div className="my-4 flex flex-wrap gap-2"><button className={darkButton} aria-pressed={favs.includes(item.slug)} onClick={() => setFavs(prev => prev.includes(item.slug) ? prev.filter(s => s!==item.slug) : [...prev,item.slug])}>{favs.includes(item.slug) ? 'Remove favourite' : 'Favourite'}</button><a className={button} href={item.image} download>Download sample ↓</a></div>
      <form className="border-t border-ink/25 pt-4" onSubmit={e => {e.preventDefault(); if(!note.trim()) return; setComments(v => ({ ...v, [item.slug]: [...(v[item.slug] ?? []), note.trim()] })); setNote('')}}><label className="block text-sm font-medium">Add a local comment<input className={`${input} mt-2`} maxLength={250} value={note} onChange={e => setNote(e.target.value)} required /></label><button className={`${button} mt-2`}>Post locally</button></form>
      <ul className="mt-4" aria-live="polite">{(comments[item.slug] ?? []).map((c,i) => <li key={i} className="break-words border-t border-ink/20 py-2">{c}</li>)}</ul>
    </Dialog>}
  </Inner>
}

export function Admin() {
  const [tab, setTab] = useState('Bookings')
  const [briefs, setBriefs] = useSession<Brief[]>('briefs', [])
  const [settings, setSettings] = useSession('admin-settings', defaults)
  const [date, setDate] = useState('')
  const [message, setMessage] = useState('')
  return <Inner marker="Production desk / Local preview">
    <div className="border-t border-ink/25 pt-4"><p className={`${tag} text-[#5134b6]`}>Not a protected admin area</p><h1 className="mt-4 font-display text-[clamp(3rem,8vw,8rem)] uppercase leading-none">Production desk.</h1><p className="mt-3 max-w-[60ch]">Test the management screens with session-only data. Changes don’t publish content, schedule shoots, or restrict access.</p></div>
    <div className="my-8 grid grid-cols-2 gap-3 sm:grid-cols-4">{[[briefs.length,'Draft briefs'],[settings.blocked.length,'Blocked dates'],[projects.length,'Concepts'],[1,'Sample gallery']].map(([n,label]) => <div className="border border-ink/25 bg-white p-4" key={label}><p className="font-display text-4xl">{n}</p><p className={`${tag} mt-2`}>{label}</p></div>)}</div>
    <nav className="mb-4 flex flex-wrap gap-2" aria-label="Admin preview areas">{['Bookings','Blocked dates','Work','Prices','Galleries'].map(t => <button key={t} aria-pressed={tab === t} className={tab === t ? darkButton : button} onClick={() => {setTab(t);setMessage('')}}>{t}</button>)}</nav>
    <section aria-label={tab} className="border border-ink/25 bg-white p-5 sm:p-7">
      <h2 className="mb-4 font-display text-3xl uppercase">{tab}</h2>
      {tab === 'Bookings' && (briefs.length ? <ul>{briefs.map(b => <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/20 py-4"><div><p className="font-semibold">{b.gift ? 'Gift / ' : ''}{b.choices[0]}</p><p className="text-sm">{b.date || 'No date specified'} · Draft only</p></div><div className="flex flex-wrap gap-2"><button className={button} onClick={() => downloadText(briefText(b), 'tct-draft.txt')}>Export</button><button className={button} onClick={() => {setBriefs(v => v.filter(d => d.id !== b.id));setMessage('Draft removed from this session.')}}>Remove</button></div></li>)}</ul> : <p>No local briefs yet. <Link to="/#booking" className="underline">Build a shoot</Link> to create one.</p>)}
      {tab === 'Blocked dates' && <><form onSubmit={e => {e.preventDefault(); if(!date || date < localToday()) return; setSettings(v => ({ ...v, blocked:[...new Set([...v.blocked,date])].sort() }));setDate('');setMessage('Date blocked in this session only.')}} className="flex flex-wrap items-end gap-3"><label className="text-sm">Date to block<input type="date" min={localToday()} className={`${input} mt-1 block`} required value={date} onChange={e => setDate(e.target.value)} /></label><button className={darkButton}>Block date</button></form><ul className="mt-4">{settings.blocked.map(d => <li key={d} className="flex items-center justify-between gap-3 border-t border-ink/20 py-2">{d}<button className={button} onClick={() => {setSettings(v => ({...v, blocked:v.blocked.filter(x => x!==d)}));setMessage('Date unblocked.')}}>Unblock</button></li>)}</ul></>}
      {tab === 'Work' && <div className="grid gap-4 md:grid-cols-2">{projects.map(p => <label key={p.slug} className="border border-ink/20 p-3 text-sm font-medium">{p.name} / Internal note<input className={`${input} mt-2`} maxLength={120} value={settings.notes[p.slug] ?? ''} onChange={e => {const value=e.target.value;setSettings(v => ({...v,notes:{...v.notes,[p.slug]:value}}))}} placeholder="Add a session-only note" /></label>)}</div>}
      {tab === 'Prices' && <><p className="mb-3">Rates aren’t published. No sample amounts have been added.</p><dl>{projects.map(p => <div key={p.slug} className="flex justify-between gap-4 border-t border-ink/20 py-3"><dt>{p.name}</dt><dd>Quote pending</dd></div>)}</dl></>}
      {tab === 'Galleries' && <><label className="block max-w-md text-sm font-medium">Sample gallery name<input className={`${input} mt-2`} value={settings.galleryName} maxLength={60} onChange={e => {const value=e.target.value;setSettings(v => ({...v,galleryName:value}));}} onBlur={() => {if(!settings.galleryName.trim())setSettings(v=>({...v,galleryName:defaults.galleryName}));}} /></label><Link to="/gallery" className={`${button} mt-4`}>Open gallery <ArrowUp /></Link></>}
      {message && <p role="status" className="mt-4 text-sm font-medium text-[#5134b6]">{message}</p>}
    </section>
  </Inner>
}

export function Missing() {
  return <Inner marker="Error / 404"><p className={`${tag} text-[#5134b6]`}>404 / Off the reel</p><h1 className="my-5 font-display text-[clamp(4rem,14vw,14rem)] leading-none uppercase">Scene missing.</h1><p className="mb-7">That frame is not on this reel.</p><Link className={darkButton} to="/">Back to opening <ArrowUp /></Link></Inner>
}

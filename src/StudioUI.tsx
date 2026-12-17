import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export const tag = 'font-mono text-sm font-medium uppercase tracking-[.12em]'
export const shell = 'mx-auto max-w-[1520px] px-5 sm:px-10 lg:px-13'
export const button = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink/35 px-5 text-center transition hover:border-ink hover:bg-ink hover:text-bone active:scale-97 ${tag}`
export const darkButton = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink bg-ink px-5 text-center text-bone transition hover:bg-violet hover:text-ink active:scale-97 ${tag}`
export const input = 'min-h-11 w-full rounded-none border border-ink/35 bg-white px-3 py-2 text-ink'

export function ArrowUp() { return <span aria-hidden="true">↗</span> }
export function SceneHeading({ n, tagLine, title, copy }: { n: string; tagLine: string; title: string; copy?: string }) {
  return <div className="mb-9 border-t border-current/25 pt-4 md:mb-13">
    <div className={`${tag} flex items-center justify-between gap-4`}><span className="flex items-center gap-2.5"><span className="inline-block size-1.5 bg-violet" />Scene {n}</span><span className="text-right">{tagLine}</span></div>
    <div className="mt-8 grid items-end gap-4 md:grid-cols-[1fr_minmax(12rem,21rem)] md:gap-8"><h2 className="font-display text-[clamp(3rem,9.5vw,9.5rem)] leading-[.93] uppercase">{title}</h2>{copy && <p className="max-w-[35ch] pb-1 text-base leading-relaxed">{copy}</p>}</div>
  </div>
}

export function Shot({ src, alt = '', className = '', eager = false }: { src: string; alt?: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState('')
  return failed === src ? <div role="img" aria-label={alt || 'Image unavailable'} className={`${className} grid place-items-center bg-[#e5dbf4] p-4 text-center text-sm text-ink`}>Image unavailable</div> : <img draggable={false} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(src)} className={`bg-[#e5dbf4] ${className}`} />
}

export function Dialog({ title, close, children, wide = false }: { title: string; close: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current, previous = document.activeElement
    el?.showModal()
    return () => { el?.close(); if (previous instanceof HTMLElement) previous.focus({ preventScroll: true }) }
  }, [])
  return <dialog ref={ref} aria-label={title} onCancel={e => { e.preventDefault(); close() }} onClick={e => { if(e.target===e.currentTarget) close() }} className={`m-auto max-h-[88svh] ${wide ? 'w-[min(95vw,1050px)]' : 'w-[min(92vw,600px)]'} overflow-auto border border-ink/20 bg-bone/95 p-5 text-ink shadow-xl backdrop:bg-ink/70 backdrop:backdrop-blur-sm sm:p-7`} data-lenis-prevent>
    <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-3xl uppercase">{title}</h2><button autoFocus className={`${button} size-11 shrink-0 px-0`} aria-label="Close dialog" onClick={close}>×</button></div>{children}
  </dialog>
}

export function useSession<T,>(key: string, initial: T) {
  const full = `tct-${key}`
  const [value, setValue] = useState<T>(() => { try { const saved = sessionStorage.getItem(full); return saved ? JSON.parse(saved) : initial } catch { return initial } })
  useEffect(() => { try { sessionStorage.setItem(full, JSON.stringify(value)) } catch { /* storage unavailable */ } }, [full, value])
  return [value, setValue] as const
}

export function downloadText(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

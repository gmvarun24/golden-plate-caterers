'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/lib/cn'

import { prefersReducedMotion } from './scroll-engine'

/**
 * "Plate and dot" cursor (fine pointers only, off under reduced motion).
 *   idle       a gold dot inside one thin ring, moving together with no trailing
 *   clickable  the dot and ring give way to the system hand pointer, with a label naming the action
 *   cards      the same, labelled "View"; drag areas show the ring and "Drag"
 *   text input hidden, so the native caret is used
 */
type Mode = 'idle' | 'active' | 'hidden'

const LABELS: Record<string, string> = { view: 'View', customise: 'Customise', drag: 'Drag' }
const TEXT_SELECTOR = 'input:not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]'
const CONTROL_SELECTOR = 'a[href], button, [role="button"], [role="checkbox"], [role="radio"], [role="tab"], [role="option"], label, summary'
/** Controls whose own name makes a useful label (not choice rows such as dish checkboxes). */
const NAMED_SELECTOR = 'a[href], button:not([role="checkbox"], [role="radio"]), [role="button"], [role="tab"], summary'
const DISABLED_SELECTOR = ':disabled, [aria-disabled="true"], [data-disabled]'
const MAX_LABEL = 40

/** What to say about the thing under the pointer: an explicit label, a card verb, or the control's name. */
function labelFor(el: Element): string {
  const own = el.closest<HTMLElement>('[data-cursor-label]')?.dataset.cursorLabel
  if (own) return own
  const kind = el.closest<HTMLElement>('[data-cursor]')?.dataset.cursor
  if (kind && LABELS[kind]) return LABELS[kind]
  const control = el.closest<HTMLElement>(NAMED_SELECTOR)
  if (!control) return ''
  const name = (control.getAttribute('aria-label') ?? control.innerText).replace(/\s+/g, ' ').replace(/\s*[→↗›]+$/, '').trim()
  return name.length <= MAX_LABEL ? name : ''
}

export function Cursor() {
  const [enabled, setEnabled] = useState(false)
  const [mode, setMode] = useState<Mode>('hidden')
  const [label, setLabel] = useState('')
  const [pressed, setPressed] = useState(false)
  const cursor = useRef<HTMLDivElement>(null)
  const tag = useRef<HTMLSpanElement>(null)
  const point = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine) and (hover: hover)')
    const update = () => setEnabled(fine.matches && !prefersReducedMotion())
    update()
    fine.addEventListener('change', update)
    return () => fine.removeEventListener('change', update)
  }, [])

  /** Keeps the label under the pointer, pulled inside the window near its edges. */
  const placeTag = useCallback(() => {
    const el = tag.current
    if (!el) return
    const { x, y } = point.current
    const left = Math.max(8, Math.min(x - el.offsetWidth / 2, window.innerWidth - el.offsetWidth - 8))
    const top = y + 30 + el.offsetHeight > window.innerHeight ? y - 14 - el.offsetHeight : y + 30
    el.style.transform = `translate3d(${left}px, ${top}px, 0)`
  }, [])

  useLayoutEffect(placeTag, [label, placeTag])

  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    root.classList.add('gp-cursor')

    let seen = false

    const read = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null
      if (el?.closest(TEXT_SELECTOR)) return setMode('hidden')
      const control = el?.closest(CONTROL_SELECTOR)
      const disabled = control?.matches(DISABLED_SELECTOR)
      setLabel(el && !disabled ? labelFor(el) : '')
      setMode(control && !disabled ? 'active' : 'idle')
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      point.current = { x: e.clientX, y: e.clientY }
      placeTag()
      if (cursor.current) cursor.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      if (!seen) {
        seen = true
        read(e.target)
      }
    }
    const onOver = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && seen) read(e.target)
    }
    const onDown = () => setPressed(true)
    const onUp = (e: PointerEvent) => {
      setPressed(false)
      const { target } = e
      requestAnimationFrame(() => read(target))
    }
    const onLeave = () => {
      seen = false
      setMode('hidden')
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    root.addEventListener('pointerleave', onLeave)
    return () => {
      root.classList.remove('gp-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerover', onOver)
      root.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled, placeTag])

  if (!enabled) return null

  const active = mode === 'active'

  return (
    <div
      aria-hidden="true"
      data-testid="cursor"
      data-mode={mode}
      className={cn(
        'pointer-events-none fixed inset-0 z-(--z-cursor) transition-opacity duration-(--duration-fast)',
        mode === 'hidden' ? 'opacity-0' : 'opacity-100',
      )}
    >
      <div ref={cursor} className={cn('absolute top-0 left-0 will-change-transform', active && 'opacity-0')}>
        <span
          className={cn(
            'absolute -top-3.5 -left-3.5 size-7 rounded-full border border-accent/70 transition-transform duration-(--duration-fast) ease-out-expo',
            pressed ? 'scale-75' : 'scale-100',
          )}
        />
        {/* The pale edge keeps the dot visible on gold buttons */}
        <span className="absolute -top-[3px] -left-[3px] size-1.5 rounded-full bg-accent-fill ring-1 ring-bg" />
      </div>
      <span
        ref={tag}
        data-testid="cursor-label"
        className={cn(
          'absolute top-0 left-0 rounded-full bg-accent-fill px-3 py-1 text-xs font-medium whitespace-nowrap text-on-accent shadow-md',
          label ? 'opacity-100' : 'opacity-0',
        )}
      >
        {label}
      </span>
    </div>
  )
}

'use client'

import { useEffect, useRef } from 'react'

import { LogoMark } from '@/components/brand/Logo'

/** How far the finger must travel (after damping) before letting go reloads the page. */
const TRIGGER = 72
const MAX = 110

const isInstalledApp = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

/**
 * Pull down from the top of the page to reload — only inside the installed app, where the phone
 * offers no refresh of its own. Safari tabs and desktops keep their native behaviour.
 * The gold mark under the header turns as you pull and spins while the page reloads.
 */
export function PullToRefresh() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !isInstalledApp() || !('ontouchstart' in window)) return

    let startY = 0
    let startX = 0
    let pulling = false
    let distance = 0
    let reloading = false

    const paint = (d: number, animate: boolean) => {
      const progress = Math.min(d / TRIGGER, 1)
      el.style.transition = animate ? 'transform 250ms var(--ease-out-expo), opacity 250ms' : 'none'
      el.style.opacity = String(progress)
      // Horizontal centring comes from the class (`translate`); this only moves it down and turns it.
      el.style.transform = `translateY(${d - 48}px) rotate(${progress * 270}deg) scale(${0.6 + progress * 0.4})`
      el.dataset.ready = String(d >= TRIGGER)
    }

    const blocked = (target: EventTarget | null) =>
      // Not while a menu, sheet or dialog is open, and not from inside one.
      document.body.hasAttribute('data-scroll-locked') ||
      (target instanceof Element && target.closest('[role="dialog"], input, textarea, select'))

    const onStart = (e: TouchEvent) => {
      if (reloading || e.touches.length !== 1 || window.scrollY > 0 || blocked(e.target)) return
      startY = e.touches[0]!.clientY
      startX = e.touches[0]!.clientX
      pulling = true
      distance = 0
    }

    const onMove = (e: TouchEvent) => {
      if (!pulling) return
      const dy = e.touches[0]!.clientY - startY
      const dx = e.touches[0]!.clientX - startX
      // Sideways swipes (carousels) and upward scrolls are not pulls.
      if (window.scrollY > 0 || dy <= 0 || Math.abs(dx) > dy) {
        if (distance > 0) paint(0, true)
        pulling = distance > 0 && dy > 0 && window.scrollY <= 0
        distance = 0
        return
      }
      distance = Math.min(MAX, dy * 0.5)
      paint(distance, false)
    }

    const onEnd = () => {
      if (!pulling) return
      pulling = false
      if (distance >= TRIGGER) {
        reloading = true
        el.dataset.reloading = 'true'
        paint(TRIGGER, true)
        navigator.vibrate?.(10)
        window.location.reload()
      } else {
        paint(0, true)
      }
      distance = 0
    }

    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('touchend', onEnd)
    window.addEventListener('touchcancel', onEnd)
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onEnd)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-pull-refresh
      className="group pointer-events-none fixed top-[calc(env(safe-area-inset-top)+4rem)] left-1/2 z-(--z-sticky) grid size-11 -translate-x-1/2 place-items-center rounded-full border border-border-accent bg-surface-raised opacity-0 shadow-md md:hidden"
    >
      {/* The spin sits on the mark, so it never fights the pull position set on the circle. */}
      <span className="grid place-items-center group-data-[reloading=true]:animate-spin-slow">
        <LogoMark className="size-7" />
      </span>
    </div>
  )
}

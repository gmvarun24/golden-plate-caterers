'use client'

import { useSyncExternalStore, type ReactNode } from 'react'

import { Button } from '@/components/ui/Button'
import { LogoMark } from '@/components/brand/Logo'
import { AddSquareIcon, DownloadIcon, ShareIcon } from '@/components/ui/icons'
import { Drawer } from '@/components/ui/Modal'

/** Chromium's install event (not in lib.dom yet). */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type InstallState =
  | { kind: 'unavailable' }
  | { kind: 'prompt'; event: BeforeInstallPromptEvent }
  | { kind: 'ios'; tablet: boolean }

const UNAVAILABLE: InstallState = { kind: 'unavailable' }
let state: InstallState = UNAVAILABLE
const listeners = new Set<() => void>()
const set = (next: InstallState) => {
  state = next
  listeners.forEach((l) => l())
}

// Listen at module load: the browser can fire `beforeinstallprompt` before React hydrates.
if (typeof window !== 'undefined') {
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  const ua = navigator.userAgent
  const isTablet = /ipad/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
  if (!standalone && (isTablet || /iphone|ipod/i.test(ua))) state = { kind: 'ios', tablet: isTablet }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    set({ kind: 'prompt', event: e as BeforeInstallPromptEvent })
  })
  window.addEventListener('appinstalled', () => set(UNAVAILABLE))
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/**
 * "Install app" — shown only where installing is possible: Chromium browsers (native prompt) and
 * iOS Safari, which has no prompt API, so a sheet walks through Share → Add to Home Screen → Add.
 * Hidden once installed.
 */
export function InstallAppButton({ appName }: { appName: string }) {
  const install = useSyncExternalStore(
    subscribe,
    () => state,
    () => UNAVAILABLE,
  )

  if (install.kind === 'unavailable') return null

  const button = (onClick?: () => void) => (
    <Button variant="secondary" size="sm" onClick={onClick}>
      <DownloadIcon />
      Install the {appName} app
    </Button>
  )

  if (install.kind === 'ios') return <IosInstallGuide appName={appName} tablet={install.tablet} trigger={button()} />

  return button(async () => {
    await install.event.prompt()
    await install.event.userChoice
    // A prompt event can only be used once; Chromium fires a fresh one if the user dismissed it.
    set(UNAVAILABLE)
  })
}

/** Three steps, each a row: number, the icon Safari shows, what to tap. */
function IosInstallGuide({ appName, tablet, trigger }: { appName: string; tablet: boolean; trigger: ReactNode }) {
  const steps: { icon: ReactNode; title: ReactNode; body: string }[] = [
    {
      icon: <ShareIcon className="size-6" />,
      title: 'Tap Share',
      body: tablet
        ? 'It’s at the top right of Safari.'
        : 'It’s in the bar at the bottom of Safari. If you can’t see it, tap ••• first.',
    },
    {
      icon: <AddSquareIcon className="size-6" />,
      title: 'Tap Add to Home Screen',
      body: 'Scroll down the list if it isn’t near the top.',
    },
    {
      icon: <LogoMark className="size-8" />,
      title: 'Tap Add',
      body: `${appName} appears on your home screen, ready to open like any app.`,
    },
  ]
  return (
    <Drawer
      side="bottom"
      trigger={trigger}
      title={`Install ${appName}`}
      description="Safari adds it in three taps."
      className="sm:inset-x-auto sm:left-1/2 sm:w-full sm:max-w-md sm:-translate-x-1/2"
    >
      <ol className="flex flex-col">
        {steps.map((s, i) => (
          <li
            key={i}
            className="grid grid-cols-[1.5rem_3rem_1fr] items-start gap-x-4 border-t border-border py-4 first:border-t-0 first:pt-1"
          >
            <span className="grid h-12 place-items-center font-display text-xl text-accent-display tabular">{i + 1}</span>
            <span
              aria-hidden="true"
              className="grid size-12 place-items-center rounded-md border border-border bg-surface text-accent"
            >
              {s.icon}
            </span>
            <span className="flex min-h-12 flex-col justify-center gap-0.5">
              <span className="font-medium text-text">{s.title}</span>
              <span className="text-sm text-text-muted">{s.body}</span>
            </span>
          </li>
        ))}
      </ol>
    </Drawer>
  )
}

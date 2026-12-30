import type { ReactNode } from 'react'

export interface WindowToaster {
  key: string
  toasterId: string | undefined
  // It was written outside this window, which now covers its own place.
  isVisiting: boolean
  toaster: ReactNode
}

// A dialog or a sheet, which shows toasters in front of itself.
export interface ToastWindowHost {
  showToaster: (shown: WindowToaster) => void
  removeToaster: (key: string) => void
}

// The last one that opened lies over all others.
let openWindows: readonly ToastWindowHost[] = []

const listeners = new Set<() => void>()

// When each window opened, counted in openings.
const openedAs = new WeakMap<ToastWindowHost, number>()
let openingCount = 0

function changeOpenWindows(nextWindows: readonly ToastWindowHost[]) {
  openWindows = nextWindows

  for (const listener of listeners) {
    listener()
  }
}

export const openToastWindows = {
  subscribe(listener: () => void) {
    listeners.add(listener)

    return function unsubscribe() {
      listeners.delete(listener)
    }
  },

  readTopWindow(): ToastWindowHost | null {
    return openWindows.at(-1) ?? null
  },

  countOpenings(): number {
    return openingCount
  },

  isOpenedAfter(openWindow: ToastWindowHost, earlierCount: number): boolean {
    const openingNumber = openedAs.get(openWindow) ?? 0

    return openingNumber > earlierCount
  },

  addWindow(openedWindow: ToastWindowHost) {
    openingCount += 1
    openedAs.set(openedWindow, openingCount)
    changeOpenWindows([...openWindows, openedWindow])

    return function removeWindow() {
      const otherWindows = openWindows.filter(function isOther(openWindow) {
        return openWindow != openedWindow
      })

      changeOpenWindows(otherWindows)
    }
  },
}

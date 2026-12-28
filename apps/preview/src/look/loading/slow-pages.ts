import type { ComponentType } from 'react'

import { pieces } from '../list/pieces'
import type { SignName } from '../list/signs'

export type LoadingSpeed = 'fast' | 'slow' | 'very-slow' | 'lost'

// Added to the real loading, because the page and its server are on one Mac.
const addedWaits: Record<LoadingSpeed, number> = {
  fast: 0,
  slow: 1800,
  'very-slow': 7000,
  lost: 2400,
}

declare global {
  interface Navigator {
    // Not in every browser.
    connection?: { saveData: boolean }
  }
}

// Every page that was asked for or pointed at loads once.
const startedPages = new Map<SignName, Promise<ComponentType>>()

export function loadPage(name: SignName, speed: LoadingSpeed) {
  const startedPage = startedPages.get(name)

  if (startedPage != null) {
    return startedPage
  }

  const page = loadSlowly(name, speed)

  startedPages.set(name, page)

  // A lost page is asked for again the next time.
  page.catch(function forgetPage() {
    startedPages.delete(name)
  })

  return page
}

// Starts while the mouse or the keyboard rests on a link. People who save data
// only load what they open.
export function preparePage(name: SignName, speed: LoadingSpeed) {
  if (navigator.connection?.saveData != true) {
    loadPage(name, speed)
  }
}

export function forgetLoadedPages() {
  startedPages.clear()
}

async function loadSlowly(name: SignName, speed: LoadingSpeed) {
  const loadedPiece = pieces[name].load()

  await waitFor(addedWaits[speed])

  if (speed == 'lost') {
    throw new Error(`${name} did not arrive`)
  }

  return await loadedPiece
}

async function waitFor(milliseconds: number) {
  if (milliseconds == 0) {
    return
  }

  await new Promise(function wait(finish) {
    setTimeout(finish, milliseconds)
  })
}

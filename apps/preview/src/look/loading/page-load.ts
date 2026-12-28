import type { ComponentType } from 'react'

import type { SignName } from '../list/signs'

export interface LoadedPage {
  name: SignName
  Piece: ComponentType
  // Another number starts the component from the beginning.
  visit: number
}

// still: a component stands there. quiet: another page was asked for, and most
// arrive now. looking: the wait can be seen. arriving: the component takes its
// place. lost: it did not come.
type Moment = 'still' | 'quiet' | 'looking' | 'arriving' | 'lost'

export interface PageLoad {
  askedName: SignName
  visit: number
  moment: Moment
  // What stands in the phones, or stood there before the wait.
  shownPage: LoadedPage | null
  // Has arrived, but the wait began too short ago to end already.
  waitingPage: LoadedPage | null
  isWaitReadable: boolean
}

export type PageLoadNews =
  | { kind: 'asked'; name: SignName }
  | { kind: 'arrived'; page: LoadedPage }
  | { kind: 'failed'; visit: number }
  | { kind: 'quiet-time-over'; visit: number }
  | { kind: 'readable-time-over'; visit: number }
  | { kind: 'took-its-place'; visit: number }

// A page that is there within this time shows no wait at all.
export const QUIET_TIME = 180
// A wait that can be seen stays at least this long, so nothing flashes.
export const READABLE_TIME = 640

// Nothing stands there yet, so the first wait can be seen at once.
export function startPageLoad(name: SignName): PageLoad {
  return {
    askedName: name,
    visit: 1,
    moment: 'looking',
    shownPage: null,
    waitingPage: null,
    isWaitReadable: false,
  }
}

export function followPageLoad(load: PageLoad, news: PageLoadNews): PageLoad {
  if (news.kind == 'asked') {
    return askForPage(load, news.name)
  }

  if (news.kind == 'arrived') {
    return receivePage(load, news.page)
  }

  // It belongs to a page that nobody waits for any more.
  if (news.visit != load.visit) {
    return load
  }

  switch (news.kind) {
    case 'failed':
      return { ...load, moment: 'lost' }

    case 'quiet-time-over':
      if (load.moment == 'quiet') {
        return { ...load, moment: 'looking' }
      }

      return load

    case 'readable-time-over':
      return endReadableTime(load)

    case 'took-its-place':
      if (load.moment == 'arriving') {
        return { ...load, moment: 'still' }
      }

      return load
  }
}

// Which page the words above the phones belong to.
export function readTitledName({ askedName, moment, shownPage }: PageLoad) {
  if (moment == 'quiet' && shownPage != null) {
    return shownPage.name
  }

  return askedName
}

function askForPage(load: PageLoad, name: SignName): PageLoad {
  const nextLoad = {
    ...load,
    askedName: name,
    visit: load.visit + 1,
    waitingPage: null,
    isWaitReadable: false,
  }

  // The old component has already left. It never comes back for a moment.
  if (load.moment == 'looking' || load.moment == 'lost') {
    return { ...nextLoad, moment: 'looking' }
  }

  return { ...nextLoad, moment: 'quiet' }
}

function receivePage(load: PageLoad, page: LoadedPage): PageLoad {
  if (page.visit != load.visit) {
    return load
  }

  if (load.moment == 'quiet') {
    return { ...load, moment: 'still', shownPage: page }
  }

  if (load.isWaitReadable) {
    return { ...load, moment: 'arriving', shownPage: page }
  }

  return { ...load, waitingPage: page }
}

function endReadableTime(load: PageLoad): PageLoad {
  if (load.waitingPage == null) {
    return { ...load, isWaitReadable: true }
  }

  return {
    ...load,
    moment: 'arriving',
    shownPage: load.waitingPage,
    waitingPage: null,
    isWaitReadable: true,
  }
}

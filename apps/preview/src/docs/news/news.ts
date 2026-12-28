import type { Href } from 'expo-router'

export interface NewsMessage {
  // Remembered when a reader closes the bar, so a new message needs a new id.
  id: string
  // Up to 40 letters, so it fits on a phone.
  text: string
  linkLabel: string
  href: Href
  // The first day it shows, and the day it is gone. Both start at midnight UTC.
  from: string
  until: string
}

// Everything the bar at the top of the website says. An offer is one more
// entry here, and it leaves by itself on its last day.
export const newsMessages: readonly NewsMessage[] = [
  {
    id: 'live-chart',
    text: 'New: live chart and morph button',
    linkLabel: 'Try the live chart',
    href: '/components/live-chart',
    from: '2026-12-28',
    until: '2027-02-01',
  },
  {
    id: 'shop-screens',
    text: 'New: a cart, checkout and order screen',
    linkLabel: 'See all screens',
    href: '/components#screens',
    from: '2026-12-28',
    until: '2027-02-01',
  },
]

type DatedMessage = Pick<NewsMessage, 'id' | 'from' | 'until'>

export function pickShownNews<Message extends DatedMessage>(
  messages: readonly Message[],
  now: Date,
  closedIds: readonly string[],
): Message[] {
  return messages.filter(function isShown(message) {
    const hasStarted = new Date(message.from) <= now
    const hasEnded = new Date(message.until) <= now
    const isClosed = closedIds.includes(message.id)

    return hasStarted && hasEnded == false && isClosed == false
  })
}

// After the last message comes the first one.
export function pickNextId(
  shownIds: readonly string[],
  currentId: string | null,
): string | undefined {
  const currentPlace = shownIds.findIndex(function isCurrent(id) {
    return id == currentId
  })

  return shownIds[currentPlace + 1] ?? shownIds[0]
}

export const CLOSED_NEWS_KEY = 'touchmade-closed-news'

export function readClosedIds(): string[] {
  try {
    const savedIds = localStorage.getItem(CLOSED_NEWS_KEY)

    if (savedIds == null) {
      return []
    }

    return savedIds.split(',')
  } catch (error) {
    // A private window can refuse. The bar then shows again after a reload.
    console.warn({ error })

    return []
  }
}

export function saveClosedIds(ids: readonly string[]) {
  try {
    localStorage.setItem(CLOSED_NEWS_KEY, ids.join(','))
  } catch (error) {
    console.warn({ error })
  }
}

// Runs inside the built page before its first drawing. The page is built days
// before it is read, so only the browser knows which message is of today, and
// whether this reader closed it. The bar then never comes or goes later.
export function writeEarlyNewsScript(messages: readonly DatedMessage[]) {
  const dates = messages.map(function readDates({ id, from, until }) {
    return { id, from, until }
  })

  return `
try {
  const closedIds = (localStorage.getItem('${CLOSED_NEWS_KEY}') || '').split(',')
  const now = new Date()
  const shownMessage = ${JSON.stringify(dates)}.find(function isShown(message) {
    return new Date(message.from) <= now && new Date(message.until) > now && !closedIds.includes(message.id)
  })

  document.documentElement.setAttribute('data-news', shownMessage ? shownMessage.id : 'none')
} catch (error) {
  console.warn({ error })
}
`
}

import { useSyncExternalStore } from 'react'

const OPEN_GROUPS_KEY = 'touchmade-open-groups'
const LIST_PLACE_KEY = 'touchmade-list-place'
const TITLE_SEPARATOR = '\n'

const listeners = new Set<() => void>()

// Which groups of the component list are open, for as long as the tab lives.
// Null until the first visit has opened one.
export function useOpenGroups(): readonly string[] | null {
  const savedTitles = useSyncExternalStore(
    subscribe,
    readSavedTitles,
    readNothing,
  )

  return splitTitles(savedTitles)
}

export function openGroup(title: string) {
  const openTitles = splitTitles(readSavedTitles()) ?? []

  if (openTitles.includes(title) == false) {
    saveTitles([...openTitles, title])
  }
}

export function closeGroup(title: string) {
  const openTitles = splitTitles(readSavedTitles()) ?? []

  saveTitles(
    openTitles.filter(function isOther(openTitle) {
      return openTitle != title
    }),
  )
}

export function saveListPlace(place: number) {
  writeToTab(LIST_PLACE_KEY, String(place))
}

export function readListPlace(): number | null {
  const savedPlace = readFromTab(LIST_PLACE_KEY)

  if (savedPlace == null) {
    return null
  }

  return Number(savedPlace)
}

function subscribe(showChange: () => void) {
  listeners.add(showChange)

  return function stopListening() {
    listeners.delete(showChange)
  }
}

function saveTitles(titles: readonly string[]) {
  writeToTab(OPEN_GROUPS_KEY, titles.join(TITLE_SEPARATOR))

  for (const showChange of listeners) {
    showChange()
  }
}

function splitTitles(savedTitles: string | null) {
  if (savedTitles == null) {
    return null
  }

  return savedTitles.split(TITLE_SEPARATOR)
}

function readSavedTitles() {
  return readFromTab(OPEN_GROUPS_KEY)
}

function readNothing() {
  return null
}

// Also what the app on a phone uses, which has no storage of a tab.
const memory = new Map<string, string>()

function readFromTab(key: string): string | null {
  const rememberedWords = memory.get(key)

  if (rememberedWords != null) {
    return rememberedWords
  }

  if (typeof sessionStorage == 'undefined') {
    return null
  }

  return sessionStorage.getItem(key)
}

function writeToTab(key: string, words: string) {
  memory.set(key, words)

  if (typeof sessionStorage == 'undefined') {
    return
  }

  try {
    sessionStorage.setItem(key, words)
  } catch (error) {
    // A private window can refuse. The list then forgets after a reload.
    console.warn({ error })
  }
}

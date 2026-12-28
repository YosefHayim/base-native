import { type RememberedPlace, readPlaceNote } from './remembered-place'

export const MY_PLACE = 'touchmade-my-place'
const LAST_FORGETTING = 'touchmade-my-place-forgotten-at'

// For what a browser refuses to keep. It ends when the page is closed.
const notesOfThisVisit = new Map<string, string>()

// What this browser knows about where somebody is. Every window and every drawn
// phone reads the same notes.
export const placeMemory = {
  read(): RememberedPlace | null {
    const note = readNote(MY_PLACE)
    const place = readPlaceNote(note, Date.now())

    if (note != null && place == null) {
      removeNote(MY_PLACE)
    }

    return place
  },

  keep(place: RememberedPlace) {
    writeNote(MY_PLACE, JSON.stringify(place))
  },

  forget() {
    writeNote(LAST_FORGETTING, `${Date.now()}`)
    removeNote(MY_PLACE)
  },

  // It changes when somebody forgets the place, in any window.
  readLastForgetting(): string | null {
    return readNote(LAST_FORGETTING)
  },
}

function readNote(name: string): string | null {
  const noteOfThisVisit = notesOfThisVisit.get(name)

  if (noteOfThisVisit != null) {
    return noteOfThisVisit
  }

  try {
    return globalThis.localStorage?.getItem(name) ?? null
  } catch (error) {
    console.warn('The place has no memory in this browser.', error)

    return null
  }
}

function writeNote(name: string, note: string) {
  try {
    globalThis.localStorage?.setItem(name, note)
    notesOfThisVisit.delete(name)
  } catch (error) {
    notesOfThisVisit.set(name, note)
    console.warn('The place has no memory in this browser.', error)
  }
}

function removeNote(name: string) {
  notesOfThisVisit.delete(name)

  try {
    globalThis.localStorage?.removeItem(name)
  } catch (error) {
    console.warn('The place has no memory in this browser.', error)
  }
}

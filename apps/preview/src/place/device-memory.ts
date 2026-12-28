import { type RememberedPlace, readPlaceNote } from './remembered-place'

export const MY_PLACE = 'touchmade-my-place'

// What this browser knows about where somebody is. A browser can block its
// storage, and then the place is known until the page is closed.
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
    removeNote(MY_PLACE)
  },
}

function readNote(name: string): string | null {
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
  } catch (error) {
    console.warn('The place has no memory in this browser.', error)
  }
}

function removeNote(name: string) {
  try {
    globalThis.localStorage?.removeItem(name)
  } catch (error) {
    console.warn('The place has no memory in this browser.', error)
  }
}

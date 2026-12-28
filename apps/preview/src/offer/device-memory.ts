import type { OfferMemory } from './arrival-rules'

const CLOSED_AT = 'touchmade-offer-closed-at'
const SAVED_EMAIL = 'touchmade-offer-email'

// What this device knows about the offer. A browser can block its storage, and
// then every visit starts without a memory.
export const offerMemory = {
  read(): OfferMemory {
    return {
      closedAt: readTime(readNote(CLOSED_AT)),
      savedEmail: readNote(SAVED_EMAIL),
    }
  },

  keepClosing(closedAt: number) {
    writeNote(CLOSED_AT, `${closedAt}`)
  },

  keepEmail(email: string) {
    writeNote(SAVED_EMAIL, email)
  },
}

function readTime(note: string | null): number | null {
  if (note == null) {
    return null
  }

  const time = Number(note)

  if (Number.isFinite(time)) {
    return time
  }

  return null
}

function readNote(name: string): string | null {
  try {
    return window.localStorage.getItem(name)
  } catch (error) {
    console.warn('The offer has no memory on this device.', error)

    return null
  }
}

function writeNote(name: string, note: string) {
  try {
    window.localStorage.setItem(name, note)
  } catch (error) {
    console.warn('The offer has no memory on this device.', error)
  }
}

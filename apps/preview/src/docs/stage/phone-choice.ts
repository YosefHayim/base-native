import { useSyncExternalStore } from 'react'

export type PhoneChoice = 'iphone' | 'android' | 'both'

export const PHONE_CHOICE_KEY = 'touchmade-phones'

const listeners = new Set<() => void>()

// Used when the browser keeps nothing, and by the app on a phone.
const memory: { choice: PhoneChoice | null } = { choice: null }

// Which phones somebody chose. It stays for the next visit. Without a choice,
// the window decides: see pickPhonesThatFit.
export function usePhoneChoice() {
  return useSyncExternalStore(subscribe, readPhoneChoice, readNoChoice)
}

export function savePhoneChoice(choice: PhoneChoice) {
  memory.choice = choice

  try {
    globalThis.localStorage?.setItem(PHONE_CHOICE_KEY, choice)
  } catch (error) {
    // A private window can refuse. The choice then ends with this visit.
    console.warn({ error })
  }

  for (const showChange of listeners) {
    showChange()
  }
}

export function readPhoneChoice(): PhoneChoice | null {
  return memory.choice ?? readSavedChoice()
}

function readSavedNote() {
  try {
    return globalThis.localStorage?.getItem(PHONE_CHOICE_KEY)
  } catch {
    // A browser that blocks its storage remembers no choice.
    return null
  }
}

function readSavedChoice(): PhoneChoice | null {
  const savedChoice = readSavedNote()

  switch (savedChoice) {
    case 'iphone':
    case 'android':
    case 'both':
      return savedChoice

    default:
      return null
  }
}

function readNoChoice() {
  return null
}

function subscribe(showChange: () => void) {
  listeners.add(showChange)

  return function stopListening() {
    listeners.delete(showChange)
  }
}

import { useSyncExternalStore } from 'react'

export type PhoneChoice = 'iphone' | 'android' | 'both'

const PHONE_CHOICE_KEY = 'touchmade-phones'
const FIRST_CHOICE: PhoneChoice = 'iphone'

const listeners = new Set<() => void>()

// Used when the browser keeps nothing, and by the app on a phone.
const memory: { choice: PhoneChoice | null } = { choice: null }

// Which phones stand on the stage. It stays for the next visit.
export function usePhoneChoice() {
  return useSyncExternalStore(subscribe, readPhoneChoice, readFirstChoice)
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

export function readPhoneChoice(): PhoneChoice {
  return memory.choice ?? readSavedChoice()
}

function readSavedChoice(): PhoneChoice {
  const savedChoice = globalThis.localStorage?.getItem(PHONE_CHOICE_KEY)

  switch (savedChoice) {
    case 'iphone':
    case 'android':
    case 'both':
      return savedChoice

    default:
      return FIRST_CHOICE
  }
}

function readFirstChoice() {
  return FIRST_CHOICE
}

function subscribe(showChange: () => void) {
  listeners.add(showChange)

  return function stopListening() {
    listeners.delete(showChange)
  }
}

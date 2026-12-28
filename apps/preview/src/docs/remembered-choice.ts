import { useSyncExternalStore } from 'react'

interface RememberedChoiceProps<Choice extends string> {
  // The name of the note in the browser, such as "touchmade-phones".
  key: string
  // Any other word that was saved, such as one of an older website, is ignored.
  choices: readonly Choice[]
}

interface RememberedChoice<Choice extends string> {
  readChoice: () => Choice | null
  saveChoice: (nextChoice: Choice) => void
  subscribe: (showChange: () => void) => () => void
}

// One choice of a visitor that this browser remembers, also for the next visit.
export function createRememberedChoice<Choice extends string>({
  key,
  choices,
}: RememberedChoiceProps<Choice>): RememberedChoice<Choice> {
  const listeners = new Set<() => void>()

  // Used when the browser keeps nothing, and by the app on a phone.
  let choiceOfThisVisit: Choice | null = null

  function readChoice(): Choice | null {
    if (choiceOfThisVisit != null) {
      return choiceOfThisVisit
    }

    const savedWord = readSavedWord(key)
    const savedChoice = choices.find(function isSaved(choice) {
      return choice == savedWord
    })

    return savedChoice ?? null
  }

  function saveChoice(nextChoice: Choice) {
    choiceOfThisVisit = nextChoice

    try {
      globalThis.localStorage?.setItem(key, nextChoice)
    } catch (error) {
      // A private window can refuse. The choice then ends with this visit.
      console.warn({ error })
    }

    for (const showChange of listeners) {
      showChange()
    }
  }

  function subscribe(showChange: () => void) {
    listeners.add(showChange)

    return function stopListening() {
      listeners.delete(showChange)
    }
  }

  return { readChoice, saveChoice, subscribe }
}

// A page that was built ahead of time starts without the choice, so this is
// null for its first drawing.
export function useRememberedChoice<Choice extends string>({
  readChoice,
  subscribe,
}: RememberedChoice<Choice>) {
  return useSyncExternalStore(subscribe, readChoice, readNoChoice)
}

function readSavedWord(key: string) {
  try {
    return globalThis.localStorage?.getItem(key)
  } catch {
    // With blocked cookies, a browser refuses even to look. Nothing is saved.
    return null
  }
}

function readNoChoice() {
  return null
}

import { useEffect, useState } from 'react'

import { makeBusiness } from './business'

const STORAGE_KEY = 'touchmade-own-business'

interface OwnChoices {
  name: string
  colorId: string
}

const noChoices: OwnChoices = { name: '', colorId: '' }

// The name and the color that the visitor gives the app. This browser remembers
// them, and nobody else hears of them.
export function useOwnBusiness() {
  const [choices, setChoices] = useState(noChoices)

  useEffect(function openSavedChoices() {
    // The page was built before anybody's browser is known.
    const openTimer = setTimeout(function showSavedChoices() {
      setChoices(readSavedChoices())
    }, 0)

    return function stopOpening() {
      clearTimeout(openTimer)
    }
  }, [])

  function change(nextChoices: OwnChoices) {
    setChoices(nextChoices)
    saveChoices(nextChoices)
  }

  return {
    business: makeBusiness(choices.name, choices.colorId),
    typedName: choices.name,
    rename(name: string) {
      change({ ...choices, name })
    },
    chooseColor(colorId: string) {
      change({ ...choices, colorId })
    },
  }
}

function readSavedChoices(): OwnChoices {
  try {
    const savedParts = window.localStorage.getItem(STORAGE_KEY)
    const parts = new URLSearchParams(savedParts ?? '')

    return {
      name: parts.get('name') ?? '',
      colorId: parts.get('color') ?? '',
    }
  } catch (error) {
    // A private window can refuse. The app then keeps its own name.
    console.warn({ error })

    return noChoices
  }
}

function saveChoices({ name, colorId }: OwnChoices) {
  const parts = new URLSearchParams({ name, color: colorId })

  try {
    window.localStorage.setItem(STORAGE_KEY, parts.toString())
  } catch (error) {
    console.warn({ error })
  }
}

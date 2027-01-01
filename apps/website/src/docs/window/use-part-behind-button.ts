import { type ComponentType, useEffect, useSyncExternalStore } from 'react'

import type { LateParts } from './late-parts'
import { waitUntilIdle } from './wait-until-idle'

// A part that nobody sees until a button is pressed, such as the settings. It
// comes once the page works, so the page itself doesn't wait for it.
export function usePartBehindButton<Name extends string, Props extends object>(
  parts: LateParts<Name, Props>,
  name: Name,
) {
  const Part = useSyncExternalStore(
    parts.followArrivals,
    function findPart(): ComponentType<Props> | null {
      return parts.find(name) ?? null
    },
    readNothing,
  )

  useEffect(
    function loadOnceThePageWorks() {
      return waitUntilIdle(function loadPart() {
        parts.loadAhead(name)
      })
    },
    [parts, name],
  )

  // A part that was lost is asked for again.
  async function askForPart() {
    try {
      parts.forgetLost()
      await parts.load(name)

      return true
    } catch (error) {
      console.error({ error })

      return false
    }
  }

  // Somebody was faster than the part. The press counts as soon as it is there.
  // Says whether it opened, so nobody presses a button that does nothing.
  async function openWithPart(open: () => void) {
    const isThere = Part != null || (await askForPart())

    if (isThere) {
      open()
    }

    return isThere
  }

  // For a panel that helps without the part too. It has to say what is missing.
  async function openEvenWithoutPart(changeOpen: (isOpen: boolean) => void) {
    if (Part == null) {
      await askForPart()
    }

    changeOpen(true)
  }

  return { Part, openWithPart, openEvenWithoutPart }
}

function readNothing() {
  return null
}

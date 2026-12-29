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

  // Somebody was faster than the part. The press counts as soon as it is there,
  // and a part that was lost is asked for again.
  async function openWithPart(open: () => void) {
    if (Part != null) {
      open()

      return
    }

    try {
      parts.forgetLost()
      await parts.load(name)
      open()
    } catch (error) {
      console.error({ error })
    }
  }

  return { Part, openWithPart }
}

function readNothing() {
  return null
}

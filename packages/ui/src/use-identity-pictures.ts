import { useEffect, useEffectEvent, useRef, useState } from 'react'

import type { FramedPicture } from './identity-check-piece'
import type { IdentityShot } from './identity-check-rules'

export type IdentityPictures = Partial<
  Record<IdentityShot, FramedPicture | undefined>
>

// Holds the pictures while they are needed, and gives each one back to the app
// the moment it isn't: taken again, another document, sent or left.
export function useIdentityPictures(
  onUnneeded: ((uris: string[]) => void) | undefined,
) {
  const [pictures, setPictures] = useState<IdentityPictures>({})
  const heldUris = useRef<string[]>([])
  const isUploading = useRef(false)
  const hasLeft = useRef(false)

  function giveBack(uris: string[]) {
    if (uris.length > 0) {
      onUnneeded?.(uris)
    }
  }

  const giveBackNow = useEffectEvent(giveBack)

  useEffect(
    function giveBackDroppedPictures() {
      const neededUris = listUris(pictures)
      const droppedUris = heldUris.current.filter(function isDropped(uri) {
        return neededUris.includes(uri) == false
      })

      heldUris.current = neededUris
      giveBackNow(droppedUris)
    },
    [pictures],
  )

  useEffect(function giveBackWhenLeaving() {
    hasLeft.current = false

    return function leave() {
      hasLeft.current = true

      // The app still reads the files. They are given back once it is done.
      if (isUploading.current == false) {
        giveBackNow(heldUris.current)
      }
    }
  }, [])

  // The files stay until the app is done with them, even when somebody leaves.
  async function keepWhile<Answer>(upload: () => Promise<Answer>) {
    isUploading.current = true

    try {
      return await upload()
    } finally {
      isUploading.current = false

      if (hasLeft.current) {
        giveBack(heldUris.current)
      }
    }
  }

  return { pictures, setPictures, giveBack, keepWhile }
}

function listUris(pictures: IdentityPictures): string[] {
  const uris: string[] = []

  for (const framed of Object.values(pictures)) {
    if (framed != null) {
      uris.push(framed.picture.uri)
    }
  }

  return uris
}

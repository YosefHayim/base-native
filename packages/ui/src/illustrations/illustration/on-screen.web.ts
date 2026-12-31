import { type RefObject, useEffect, useState } from 'react'

interface PicturePlace {
  isIntersecting: boolean
}

interface PlaceObserver {
  observe: (picture: unknown) => void
  disconnect: () => void
}

declare const IntersectionObserver: new (
  onMove: (places: readonly PicturePlace[]) => void,
) => PlaceObserver

// A browser moves every picture itself, so one that is scrolled away costs
// work that nobody sees.
export function useIsOnScreen(picture: RefObject<unknown>): boolean {
  const [isOnScreen, setIsOnScreen] = useState(true)

  useEffect(
    function followPicture() {
      const observer = new IntersectionObserver(function rememberPlace(places) {
        const latestPlace = places.at(-1)

        if (latestPlace != null) {
          setIsOnScreen(latestPlace.isIntersecting)
        }
      })

      observer.observe(picture.current)

      return function stopFollowing() {
        observer.disconnect()
      }
    },
    [picture],
  )

  return isOnScreen
}

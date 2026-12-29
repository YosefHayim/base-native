import { useEffect, useRef, useState } from 'react'

import { isSamePlace, type MapPoint } from './location-picker-points'

export interface PickedAddress {
  // Such as the street and its number.
  title: string
  description?: string
  // Why this place can't be used, such as outside the area you deliver to.
  problem?: string
}

// Null means that the place has no address, such as in a forest.
export type FindAddress = (point: MapPoint) => Promise<PickedAddress | null>

interface FoundAddress {
  point: MapPoint
  address: PickedAddress | null
  hasFailed: boolean
}

interface AddressSettings {
  point: MapPoint
  isMoving: boolean
  onFindAddress: FindAddress
}

// Asks once the map stands still, and forgets an answer that comes for a place
// the map has left meanwhile. Nothing while it is still looking.
export function useFoundAddress({
  point,
  isMoving,
  onFindAddress,
}: AddressSettings) {
  const [found, setFound] = useState<FoundAddress | null>(null)
  const isFoundHere = isSamePlace(found?.point ?? null, point)
  const isAsking = isMoving == false && isFoundHere == false
  const latest = useRef({ point, onFindAddress })

  useEffect(function rememberLatest() {
    latest.current = { point, onFindAddress }
  })

  // The numbers and not the point, because an app may write a new object with
  // the same numbers every time it draws.
  const { latitude, longitude } = point

  useEffect(
    function askForAddress() {
      if (isAsking == false) {
        return
      }

      const askedPoint = { latitude, longitude }
      let isOutdated = false

      async function findAddress() {
        let address: PickedAddress | null = null
        let hasFailed = false

        try {
          address = await latest.current.onFindAddress(askedPoint)
        } catch {
          hasFailed = true
        }

        if (isOutdated == false) {
          setFound({ point: askedPoint, address, hasFailed })
        }
      }

      findAddress()

      return function forgetAnswer() {
        isOutdated = true
      }
    },
    [isAsking, latitude, longitude],
  )

  function tryAgain() {
    setFound(null)
  }

  if (isFoundHere == false) {
    return { found: null, tryAgain }
  }

  return { found, tryAgain }
}

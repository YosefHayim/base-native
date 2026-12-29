import { useState } from 'react'
import type { GestureResponderEvent } from 'react-native'
import { KEEP_FINGER } from './keep-finger'
import { keepOnRope } from './price-tug-prices'
import {
  readPlaceAtShare,
  readShareOfWidth,
  resistPull,
} from './price-tug-rope'

interface Grip {
  startX: number
  startY: number
  startPlace: number
  place: number
  pulledDown: number
  hasMoved: boolean
}

interface KnotGrip {
  knotPlace: number
  width: number
  isRightToLeft: boolean
  disabled: boolean
  onPlaceChange: (place: number) => void
}

export function useKnotGrip({
  knotPlace,
  width,
  isRightToLeft,
  disabled,
  onPlaceChange,
}: KnotGrip) {
  const [grip, setGrip] = useState<Grip | null>(null)

  function canGrab() {
    return disabled == false
  }

  function grabKnot(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent
    const place = keepOnRope(knotPlace)

    setGrip({
      startX: pageX,
      startY: pageY,
      startPlace: place,
      place,
      pulledDown: 0,
      hasMoved: false,
    })

    return KEEP_FINGER
  }

  function pullKnot(event: GestureResponderEvent) {
    if (grip == null) {
      return
    }

    const movedRight = event.nativeEvent.pageX - grip.startX
    const movedDown = event.nativeEvent.pageY - grip.startY
    const longestMove = Math.max(Math.abs(movedRight), Math.abs(movedDown))
    const hasMoved = grip.hasMoved || longestMove >= SHORTEST_PULL

    if (hasMoved == false) {
      return
    }

    const place = readPulledPlace(grip.startPlace, movedRight)

    setGrip({ ...grip, place, hasMoved, pulledDown: resistPull(movedDown) })
    onPlaceChange(place)
  }

  // A press without a pull brings the knot to the finger.
  function letGo(event: GestureResponderEvent) {
    if (grip?.hasMoved == false) {
      const touchedPlace = readTouchedPlace(event.nativeEvent.locationX)

      onPlaceChange(touchedPlace)
    }

    setGrip(null)
  }

  function loseGrip() {
    setGrip(null)
  }

  function keepGrip() {
    return false
  }

  function readPulledPlace(startPlace: number, movedRight: number) {
    const ropeLength = (readShareOfWidth(1) - readShareOfWidth(0)) * width
    const movedPlace = movedRight / ropeLength

    if (isRightToLeft) {
      return keepOnRope(startPlace - movedPlace)
    }

    return keepOnRope(startPlace + movedPlace)
  }

  function readTouchedPlace(touchedX: number) {
    const share = touchedX / width

    if (isRightToLeft) {
      return keepOnRope(readPlaceAtShare(1 - share))
    }

    return keepOnRope(readPlaceAtShare(share))
  }

  const touches = {
    onStartShouldSetResponder: canGrab,
    onResponderGrant: grabKnot,
    onResponderMove: pullKnot,
    onResponderRelease: letGo,
    onResponderTerminate: loseGrip,
    onResponderTerminationRequest: keepGrip,
  }

  return { grip, touches }
}

const SHORTEST_PULL = 4

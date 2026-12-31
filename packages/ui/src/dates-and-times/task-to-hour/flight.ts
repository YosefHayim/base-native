import { useState } from 'react'
import { Animated, Easing } from 'react-native'
import { useTimeScale } from '../hooks/use-reduced-motion'
import type { ScreenBox } from './day-agenda-drag'
import type { FingerPoint } from './task-to-hour-rules'

interface SlipSize {
  width: number
  height: number
}

const FLIGHT_MILLISECONDS = 240
const LIFT_MILLISECONDS = 160
const TILT = '-1.6deg'

function createPlace() {
  return {
    // Where the finger is, and where on the slip it holds it.
    fingerX: new Animated.Value(0),
    fingerY: new Animated.Value(0),
    heldX: new Animated.Value(0),
    heldY: new Animated.Value(0),
    width: new Animated.Value(0),
    height: new Animated.Value(0),
    // 0 lies flat, 1 is up in the hand.
    lift: new Animated.Value(0),
  }
}

// The slip in the hand: it lifts, follows the finger and flies to its place.
export function useSlipFlight() {
  const timeScale = useTimeScale()
  const [place] = useState(createPlace)

  function glide(part: Animated.Value, toValue: number, milliseconds: number) {
    return Animated.timing(part, {
      toValue,
      duration: milliseconds * timeScale,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    })
  }

  function layAt(box: ScreenBox) {
    place.fingerX.setValue(box.left)
    place.fingerY.setValue(box.top)
    place.heldX.setValue(0)
    place.heldY.setValue(0)
    place.width.setValue(box.width)
    place.height.setValue(box.height)
    place.lift.setValue(0)
  }

  function liftFrom(box: ScreenBox, finger: FingerPoint) {
    layAt(box)
    place.fingerX.setValue(finger.x)
    place.fingerY.setValue(finger.y)
    place.heldX.setValue(finger.x - box.left)
    place.heldY.setValue(finger.y - box.top)

    glide(place.lift, 1, LIFT_MILLISECONDS).start()
  }

  function follow(finger: FingerPoint) {
    place.fingerX.setValue(finger.x)
    place.fingerY.setValue(finger.y)
  }

  // A long event is folded to a slip over the list, and unfolds over the day.
  function resize({ width, height }: SlipSize, held: FingerPoint) {
    const folding = Animated.parallel([
      glide(place.width, width, LIFT_MILLISECONDS),
      glide(place.height, height, LIFT_MILLISECONDS),
      glide(place.heldX, held.x, LIFT_MILLISECONDS),
      glide(place.heldY, held.y, LIFT_MILLISECONDS),
    ])

    folding.start()
  }

  function flyTo(box: ScreenBox, onLanded: () => void) {
    const flight = Animated.parallel([
      glide(place.fingerX, box.left, FLIGHT_MILLISECONDS),
      glide(place.fingerY, box.top, FLIGHT_MILLISECONDS),
      glide(place.heldX, 0, FLIGHT_MILLISECONDS),
      glide(place.heldY, 0, FLIGHT_MILLISECONDS),
      glide(place.width, box.width, FLIGHT_MILLISECONDS),
      glide(place.height, box.height, FLIGHT_MILLISECONDS),
      glide(place.lift, 0, FLIGHT_MILLISECONDS),
    ])

    flight.start(function finishFlight({ finished }) {
      if (finished) {
        onLanded()
      }
    })

    return flight
  }

  const flightStyle = {
    left: Animated.subtract(place.fingerX, place.heldX),
    top: Animated.subtract(place.fingerY, place.heldY),
    width: place.width,
    height: place.height,
    transform: [
      {
        rotate: place.lift.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', TILT],
        }),
      },
      {
        scale: place.lift.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.03],
        }),
      },
    ],
  }

  return { flightStyle, layAt, liftFrom, follow, resize, flyTo }
}

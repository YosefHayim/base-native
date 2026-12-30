import { type ReactNode, useEffect, useEffectEvent, useState } from 'react'
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native'

import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { keepBetween } from '../device/keep-between'
import { keepsLeftOnLeft } from '../device/keeps-left-on-left'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { PaperBall } from './toss-bin-drawing'
import {
  BALL_SIDE,
  type Flight,
  type Pose,
  readFlightPose,
} from './toss-bin-flight'

export interface ThingSize {
  width: number
  height: number
}

// The one thing that is in a hand or on its way.
export interface AirThing {
  id: string
  size: ThingSize
  // Where it is while a hand holds it, and where a flight begins.
  pose: Pose
  flight: Flight | null
  // A thing that goes in or comes out passes behind the front of the bin.
  isBehindFront: boolean
}

interface AirThingPictureProps {
  air: AirThing
  pose: Pose
  children: ReactNode
}

export function useAirThing(onLanded: (thing: AirThing) => void) {
  const timeScale = useTimeScale()
  const [air, setAir] = useState<AirThing | null>(null)
  const [flyingPose, setFlyingPose] = useState<Pose | null>(null)

  const land = useEffectEvent(function land(thing: AirThing) {
    setAir(null)
    setFlyingPose(null)
    onLanded(thing)
  })

  useEffect(
    function flyUntilLanded() {
      if (air?.flight == null) {
        return
      }

      const { flight } = air
      const milliseconds = flight.milliseconds * timeScale
      let startedAt: number | null = null
      let nextFrame = requestAnimationFrame(drawFrame)

      function drawFrame(frameTime: number) {
        if (startedAt == null) {
          startedAt = frameTime
        }

        const passed = frameTime - startedAt

        // With less motion the flight takes no time, so it is over at once.
        if (air != null && passed >= milliseconds) {
          land(air)
          return
        }

        setFlyingPose(readFlightPose(flight, passed / milliseconds))
        nextFrame = requestAnimationFrame(drawFrame)
      }

      return function stopFlight() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [air, timeScale],
  )

  function changeAir(nextAir: AirThing | null) {
    setFlyingPose(null)
    setAir(nextAir)
  }

  return { air, pose: flyingPose ?? air?.pose, changeAir }
}

// The flat thing shrinks and pales while the ball of paper appears in its place.
export function AirThingPicture({ air, pose, children }: AirThingPictureProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const { width, height } = air.size

  // A wide thing is squeezed from the sides first, so the ball that takes over
  // is about as large as what is left of it.
  const sideShare = Math.sqrt(pose.crumple)
  const thingScaleX = mix(LIFTED_SCALE, BALL_SIDE / width, sideShare)
  const thingScaleY = mix(LIFTED_SCALE, BALL_SIDE / height, pose.crumple)
  const ballScale = mix(BALL_START_SCALE, 1, pose.crumple)

  return (
    <View pointerEvents="none" style={[styles.wholeControl, keepsLeftOnLeft()]}>
      <View
        style={[
          styles.thing,
          pickReadingDirection(isRightToLeft),
          {
            width,
            height,
            left: pose.x - width / 2,
            top: pose.y - height / 2,
            opacity: readShareBetween(pose.crumple, 0.5, 0.36),
            transform: [
              { rotate: `${pose.turn}deg` },
              { scaleX: thingScaleX },
              { scaleY: thingScaleY },
            ],
          },
        ]}
      >
        {children}
      </View>

      <View
        style={[
          styles.ball,
          {
            left: pose.x - BALL_SIDE / 2,
            top: pose.y - BALL_SIDE / 2,
            opacity: readShareBetween(pose.crumple, 0.28, 0.42),
            transform: [{ scale: ballScale }, { rotate: `${pose.turn}deg` }],
          },
        ]}
      >
        <PaperBall turn={0} />
      </View>
    </View>
  )
}

// What is written on the thing still reads the way of its language.
function pickReadingDirection(isRightToLeft: boolean): ViewStyle | null {
  if (Platform.OS == 'web' || isRightToLeft == false) {
    return null
  }

  return { direction: 'rtl' }
}

const LIFTED_SCALE = 1.03
const BALL_START_SCALE = 2

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}

// 0 at the start and 1 at the end, also when the end is the smaller amount.
function readShareBetween(amount: number, start: number, end: number): number {
  const share = (amount - start) / (end - start)

  return keepBetween(share, 0, 1)
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    wholeControl: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    },
    thing: {
      position: 'absolute',
      borderRadius: design.radiusLarge,
      boxShadow: design.panelShadow,
    },
    ball: {
      position: 'absolute',
      width: BALL_SIDE,
      height: BALL_SIDE,
    },
  })

  return styles
}

prepareStyles(createStyles)

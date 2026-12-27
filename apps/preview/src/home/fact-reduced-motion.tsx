import { Button } from 'base-native/button'
import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { type Motion, readShare } from 'base-native/illustration-motion'
import { Switch } from 'base-native/switch'
import type { ReactNode } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/home.json'

import { FactPlate } from './fact-plate'
import {
  type FactScene,
  type FactSceneProps,
  type FactStory,
  useMotion,
} from './fact-story'

const ROUND_SECONDS = 2.8
const ROUNDS = 2

const LEAVES = { start: 0.4, end: 0.75 }
const ARRIVES = { start: 1, end: 1.9 }
const HIDDEN_BELOW = 170

// Where the sheet was at earlier moments of its way up, like a photograph
// that is exposed several times.
const trail = [
  { below: 52, readStrength: createTrailMotion(52, 0.2) },
  { below: 33, readStrength: createTrailMotion(33, 0.38) },
  { below: 18, readStrength: createTrailMotion(18, 0.64) },
  { below: 7, readStrength: createTrailMotion(7, 1) },
]

// The same sheet opens on two phones at the same moment. One phone has the
// setting on, and there the sheet is simply there.
function ReducedMotionPicture({ story }: FactSceneProps) {
  const looks = useLooks(describeLooks)
  const sheetDown = useMotion(story, readSheetDown)
  const presence = useMotion(story, readPresence)

  return (
    <>
      <PhoneTop isMotionReduced={false} style={looks.leftPhone}>
        {trail.map(function showMoment({ below, readStrength }) {
          return (
            <TrailMoment
              key={below}
              below={below}
              readStrength={readStrength}
              story={story}
            />
          )
        })}
        <Animated.View
          style={[looks.sheet, { transform: [{ translateY: sheetDown }] }]}
        >
          <TableSheet />
        </Animated.View>
      </PhoneTop>

      <PhoneTop isMotionReduced style={looks.rightPhone}>
        <Animated.View style={[looks.sheet, { opacity: presence }]}>
          <TableSheet />
        </Animated.View>
      </PhoneTop>
    </>
  )
}

interface PhoneTopProps {
  children: ReactNode
  isMotionReduced: boolean
  style: { left: number }
}

function PhoneTop({ children, isMotionReduced, style }: PhoneTopProps) {
  const looks = useLooks(describeLooks)

  return (
    <FactPlate style={[looks.phone, style]}>
      <View style={looks.screen}>
        {children}
        <View style={looks.setting}>
          <Text style={looks.settingName}>{copy.motionSetting}</Text>
          <Switch
            checked={isMotionReduced}
            entrance="none"
            size="sm"
            onCheckedChange={ignore}
          />
        </View>
      </View>
    </FactPlate>
  )
}

function TableSheet() {
  const looks = useLooks(describeLooks)

  return (
    <>
      <Text style={looks.sheetTitle}>{copy.motionTable}</Text>
      <Text style={looks.sheetLine}>{copy.motionTime}</Text>
      <Button
        entrance="none"
        label={copy.motionConfirm}
        size="sm"
        style={looks.sheetButton}
      />
    </>
  )
}

interface TrailMomentProps {
  story: FactStory
  below: number
  readStrength: Motion
}

function TrailMoment({ story, below, readStrength }: TrailMomentProps) {
  const looks = useLooks(describeLooks)
  const opacity = useMotion(story, readStrength)

  return (
    <Animated.View
      style={[looks.trail, { opacity, transform: [{ translateY: below }] }]}
    />
  )
}

function ignore() {}

function readRoundSeconds(seconds: number): number {
  return seconds % ROUND_SECONDS
}

// Fast at first, then it settles softly.
function readArrival(seconds: number): number {
  const wayLeft = 1 - readShare(readRoundSeconds(seconds), ARRIVES)

  return 1 - wayLeft * wayLeft * wayLeft
}

function readSheetDown(seconds: number): number {
  const wayGone = readShare(readRoundSeconds(seconds), LEAVES)
  const share = wayGone * wayGone - readArrival(seconds)

  return share * HIDDEN_BELOW
}

function readPresence(seconds: number): number {
  const roundSeconds = readRoundSeconds(seconds)
  const isAway = roundSeconds > LEAVES.start && roundSeconds < ARRIVES.start

  return Number(isAway == false)
}

// A moment appears as soon as the sheet has passed it.
function createTrailMotion(below: number, strength: number): Motion {
  return function readTrail(seconds: number): number {
    const fadedOut = readShare(readRoundSeconds(seconds), {
      start: LEAVES.start - 0.3,
      end: LEAVES.start,
    })

    const hasPassed =
      readArrival(seconds) > 0 && readSheetDown(seconds) <= below

    if (hasPassed) {
      return strength
    }

    return strength * (1 - fadedOut)
  }
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    phone: {
      top: 20,
      width: 150,
      height: 240,
      borderRadius: 26,
    },
    leftPhone: {
      left: 11,
    },
    rightPhone: {
      left: 175,
    },
    screen: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: 26,
      borderCurve: 'continuous',
    },
    setting: {
      position: 'absolute',
      top: 0,
      right: 0,
      left: 0,
      height: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    settingName: {
      color: design.foreground,
      fontSize: 11.5,
      fontWeight: '500',
    },
    sheet: {
      position: 'absolute',
      top: 60,
      right: 12,
      left: 12,
      height: 98,
      justifyContent: 'center',
      paddingHorizontal: 11,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: 15,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    sheetTitle: {
      color: design.foreground,
      fontSize: 12.5,
      fontWeight: '600',
    },
    sheetLine: {
      marginTop: 1,
      color: design.mutedForeground,
      fontSize: 11,
    },
    sheetButton: {
      marginTop: 8,
    },
    // Only the lower edge of the sheet, where it was a moment ago.
    trail: {
      position: 'absolute',
      top: 143,
      right: 12,
      left: 12,
      height: 15,
      borderWidth: 1.5,
      borderTopWidth: 0,
      borderColor: design.primaryInk,
      borderBottomLeftRadius: 15,
      borderBottomRightRadius: 15,
      borderCurve: 'continuous',
    },
  })

  return looks
}

prepareLooks(describeLooks)

export const reducedMotionScene: FactScene = {
  seconds: ROUND_SECONDS * ROUNDS,
  Picture: ReducedMotionPicture,
}

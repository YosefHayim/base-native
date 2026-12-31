import { Animated, Easing, Platform } from 'react-native'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { DIALOG_HEIGHT, DIALOG_SHARE, DIALOG_WIDTH } from './dialog-size'

// Every device moves its screens in its own way.
export type MovesLike = 'iphone' | 'android' | 'web'

// A push leads deeper, a sheet asks something, and a cover takes the whole
// screen, as a call does.
export type ScreenMovement = 'push' | 'sheet' | 'cover'

export interface ScreenRoom {
  width: number
  height: number
}

// Where a screen is on its way. The values move without drawing React again.
export interface ScreenMotion {
  // 0 is outside, 1 is in its place.
  presence: Animated.Value
  // Android fades a screen faster than it moves it.
  visibility: Animated.Value
  // How far Android's back gesture has shrunk the screen.
  pulled: Animated.Value
}

export function pickOwnMoves(): MovesLike {
  if (Platform.OS == 'ios') {
    return 'iphone'
  }

  if (Platform.OS == 'android') {
    return 'android'
  }

  return 'web'
}

export function createMotion(isInPlace: boolean): ScreenMotion {
  return {
    presence: new Animated.Value(Number(isInPlace)),
    visibility: new Animated.Value(Number(isInPlace)),
    pulled: new Animated.Value(0),
  }
}

const speedUp = Easing.bezier(0.3, 0, 0.8, 0.15)
const slowDown = Easing.bezier(0.05, 0.7, 0.1, 1)
const iphoneCurve = Easing.bezier(0.32, 0.72, 0, 1)
const webCurve = Easing.bezier(0.2, 0, 0, 1)

const SPEED_UP_TIME = 1 / 6
const SPEED_UP_WAY = 0.4

// "fast_out_extra_slow_in" of Android: away quickly, then a long landing.
function androidCurve(time: number) {
  if (time < SPEED_UP_TIME) {
    return speedUp(time / SPEED_UP_TIME) * SPEED_UP_WAY
  }

  const landingTime = (time - SPEED_UP_TIME) / (1 - SPEED_UP_TIME)

  return SPEED_UP_WAY + slowDown(landingTime) * (1 - SPEED_UP_WAY)
}

interface Pace {
  milliseconds: number
  easing: (time: number) => number
  fade: { delay: number; milliseconds: number }
}

const NO_FADE = { delay: 0, milliseconds: 0 }

// Android's numbers are those of its own activity_open_enter and
// activity_close_exit.
export function pickPace(
  movesLike: MovesLike,
  movement: ScreenMovement,
  isLeaving: boolean,
): Pace {
  if (movesLike == 'web') {
    return {
      milliseconds: 220,
      easing: webCurve,
      fade: { delay: 0, milliseconds: 180 },
    }
  }

  if (movesLike == 'iphone') {
    return { milliseconds: 480, easing: iphoneCurve, fade: NO_FADE }
  }

  if (movement != 'push') {
    return { milliseconds: 450, easing: androidCurve, fade: NO_FADE }
  }

  if (isLeaving) {
    return {
      milliseconds: 450,
      easing: androidCurve,
      fade: { delay: 35, milliseconds: 83 },
    }
  }

  return {
    milliseconds: 450,
    easing: androidCurve,
    fade: { delay: 50, milliseconds: 83 },
  }
}

const ANDROID_WAY = 96
const WEB_WAY = 16
const SMALLEST_PULLED_SCALE = 0.9
const GAP_AT_EDGE = 8

interface WayInQuestion {
  motion: ScreenMotion
  movement: ScreenMovement
  movesLike: MovesLike
  room: ScreenRoom
  // 1 from left to right, -1 from right to left.
  towardsEnd: 1 | -1
}

// How a screen itself comes in and goes out.
export function listWayIn({
  motion,
  movement,
  movesLike,
  room,
  towardsEnd,
}: WayInQuestion) {
  const { presence, pulled } = motion

  if (movesLike == 'web') {
    const smallShift = presence.interpolate({
      inputRange: [0, 1],
      outputRange: [WEB_WAY, 0],
    })

    if (movement == 'push') {
      return [{ translateX: Animated.multiply(smallShift, towardsEnd) }]
    }

    return [{ translateY: smallShift }]
  }

  if (movement == 'cover') {
    const comeUp = presence.interpolate({
      inputRange: [0, 1],
      outputRange: ['100%', '0%'],
    })

    return [{ translateY: comeUp }]
  }

  if (movement == 'sheet') {
    const comeUp = presence.interpolate({
      inputRange: [0, 1],
      outputRange: [room.height, 0],
    })

    return [{ translateY: comeUp }]
  }

  if (movesLike == 'iphone') {
    const comeIn = presence.interpolate({
      inputRange: [0, 1],
      outputRange: [`${100 * towardsEnd}%`, '0%'],
    })

    return [{ translateX: comeIn }]
  }

  const comeIn = presence.interpolate({
    inputRange: [0, 1],
    outputRange: [ANDROID_WAY * towardsEnd, 0],
  })
  const followFinger = pulled.interpolate({
    inputRange: [0, 1],
    outputRange: [0, (room.width / 20 - GAP_AT_EDGE) * towardsEnd],
  })
  const shrink = pulled.interpolate({
    inputRange: [0, 1],
    outputRange: [1, SMALLEST_PULLED_SCALE],
  })

  return [{ translateX: Animated.add(comeIn, followFinger) }, { scale: shrink }]
}

export interface CoveringScreen {
  motion: ScreenMotion
  movement: ScreenMovement
}

// How the screen below makes room for the one that covers it.
export function listWayAside(
  covering: CoveringScreen | undefined,
  movesLike: MovesLike,
  towardsEnd: 1 | -1,
) {
  if (covering?.movement != 'push' || movesLike == 'web') {
    return []
  }

  const { presence, pulled } = covering.motion

  if (movesLike == 'iphone') {
    const makeRoom = presence.interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', `${-33.4 * towardsEnd}%`],
    })

    return [{ translateX: makeRoom }]
  }

  const makeRoom = presence.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -ANDROID_WAY * towardsEnd],
  })
  // The back gesture shows the screen below, so it stands in its place.
  const comeBack = pulled.interpolate({
    inputRange: [0, 0.3],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })

  return [{ translateX: Animated.multiply(makeRoom, comeBack) }]
}

// How much of the scrim lies on the screen below, from 0 to 1.
export function pickShade(
  covering: CoveringScreen | undefined,
  movesLike: MovesLike,
) {
  if (covering == null || covering.movement == 'cover') {
    return null
  }

  const { presence, pulled } = covering.motion

  if (covering.movement == 'sheet') {
    return presence.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 0.64],
    })
  }

  if (movesLike == 'iphone') {
    return presence.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 0.24],
    })
  }

  if (movesLike == 'android') {
    const shadeWhilePulled = pulled.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 0.32],
    })

    return Animated.multiply(shadeWhilePulled, presence)
  }

  return null
}

const NARROWEST_WIDE_ROOM = 700
const SHEET_BELOW_SIGNS = 12

// A sheet leaves a part of the screen below in sight. In a wide room it stands
// in the middle, and on a small Android phone or website it is a whole screen.
export function placeSheet(
  room: ScreenRoom,
  insets: ScreenInsets,
  movesLike: MovesLike,
) {
  if (room.width >= NARROWEST_WIDE_ROOM) {
    const height = Math.min(DIALOG_HEIGHT, room.height * DIALOG_SHARE)

    return {
      box: {
        width: DIALOG_WIDTH,
        height,
        top: (room.height - height) / 2,
        left: (room.width - DIALOG_WIDTH) / 2,
        borderRadius: 24,
      },
      insets: { top: 8, bottom: 0 },
    }
  }

  if (movesLike == 'iphone' && insets.top > 0) {
    return {
      box: {
        top: insets.top - SHEET_BELOW_SIGNS,
        bottom: 0,
        left: 0,
        right: 0,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
      },
      insets: { top: 8, bottom: insets.bottom },
    }
  }

  return { box: { top: 0, bottom: 0, left: 0, right: 0 }, insets }
}

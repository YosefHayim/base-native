import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  Image,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

import {
  type PieceShape,
  type Place,
  pickCorner,
  type Size,
  WIDTH_PER_HEIGHT,
} from './identity-check-rules'
import { canUseNativeDriver } from './native-driver'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useReducedMotion } from './use-reduced-motion'

// Pictures, and places on them, are the same in every language.
export function Unmirrored({ style, ...viewProps }: ViewProps) {
  return <View {...viewProps} dir="ltr" style={[pickPhoneDirection(), style]} />
}

// The browser takes the direction from dir and doesn't know the style.
function pickPhoneDirection(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}

export interface IdentityPicture {
  // Where the picture is on the phone. It goes to onSend as it is.
  uri: string
  // Drawn instead of the picture at uri, when an Image can't show it.
  view?: ReactNode
}

// What the camera saw, and the part of it that stood in the frame.
export interface FramedPicture {
  picture: IdentityPicture
  room: Size
  frame: Place
}

interface IdentityPieceProps {
  shape: PieceShape
  width: number
  framed?: FramedPicture | undefined
  style?: StyleProp<ViewStyle>
}

// One thing the check needs, in its real shape: a sketch until the person took
// its picture, and from then on that picture.
export function IdentityPiece({
  shape,
  width,
  framed,
  style,
}: IdentityPieceProps) {
  const looks = useLooks(describeLooks)
  const plateSize = {
    width,
    height: width / WIDTH_PER_HEIGHT[shape],
    borderRadius: pickCorner(shape, width),
  }

  return (
    <Unmirrored aria-hidden={true} style={[looks.plate, plateSize, style]}>
      {framed == null && <PieceSketch shape={shape} />}
      {framed != null && <FramedPart framed={framed} width={width} />}
    </Unmirrored>
  )
}

export function PictureView({ uri, view }: IdentityPicture) {
  const looks = useLooks(describeLooks)

  if (view != null) {
    return <Unmirrored style={looks.fill}>{view}</Unmirrored>
  }

  return <Image resizeMode="cover" source={{ uri }} style={looks.fill} />
}

interface FramedPartProps {
  framed: FramedPicture
  width: number
}

// The whole picture is drawn at its own size and made smaller, so the piece
// shows exactly what stood in the frame.
function FramedPart({ framed, width }: FramedPartProps) {
  const looks = useLooks(describeLooks)
  const { picture, room, frame } = framed
  const scale = width / frame.width
  const wholePicture = {
    left: -frame.left * scale,
    top: -frame.top * scale,
    width: room.width,
    height: room.height,
    transform: [{ scale }],
  }

  return (
    <View style={[looks.wholePicture, wholePicture]}>
      <PictureView {...picture} />
    </View>
  )
}

interface PieceSketchProps {
  shape: PieceShape
}

function PieceSketch({ shape }: PieceSketchProps) {
  const theme = useTheme()
  const sketchWidth = 100 * WIDTH_PER_HEIGHT[shape]
  const ink = theme.switchTrack

  return (
    <Svg height="100%" viewBox={`0 0 ${sketchWidth} 100`} width="100%">
      {shape == 'front' && (
        <>
          <Rect fill={ink} height={7} rx={3.5} width={46} x={12} y={13} />
          <Rect fill={ink} height={52} rx={6} width={42} x={12} y={34} />
          <Path d={FRONT_LINES} fill={ink} />
        </>
      )}

      {shape == 'back' && (
        <>
          <Rect fill={ink} height={20} width={sketchWidth} x={0} y={14} />
          <Path d={BACK_LINES} fill={ink} />
        </>
      )}

      {shape == 'page' && (
        <>
          <Rect fill={ink} height={46} rx={6} width={36} x={12} y={13} />
          <Path d={PAGE_LINES} fill={ink} />
        </>
      )}

      {shape == 'face' && (
        <>
          <Circle cx={sketchWidth / 2} cy={42} fill={ink} r={16} />
          <Path d={SHOULDERS} fill={ink} />
        </>
      )}
    </Svg>
  )
}

const FRONT_LINES =
  'M66 36h64v7H66zM66 52h44v7H66zM66 68h54v7H66zM118 12h28v14h-28z'
const BACK_LINES = 'M12 46h88v7H12zM12 62h60v7H12zM118 48h28v28h-28z'
const PAGE_LINES =
  'M60 15h62v7H60zM60 31h44v7H60zM60 47h52v7H60zM12 72h118v5H12zM12 83h118v5H12z'
const SHOULDERS = 'M8 100a30 34 0 0 1 60 0z'

export interface StackPiece {
  shape: PieceShape
  framed: FramedPicture | undefined
}

interface PieceStackProps {
  pieces: readonly StackPiece[]
  // Each piece is lifted in turn, as when somebody looks at one after the other.
  isBeingChecked?: boolean
  // Lies on the corner, such as a tick.
  mark?: ReactNode
}

// Everything the check needs, lying on a table.
export function PieceStack({
  pieces,
  isBeingChecked = false,
  mark,
}: PieceStackProps) {
  const looks = useLooks(describeLooks)
  const lift = useTurns(isBeingChecked, pieces.length)
  const placeLooks = {
    front: looks.stackFront,
    page: looks.stackFront,
    back: looks.stackBack,
    face: looks.stackFace,
  }

  return (
    <View aria-hidden={true} style={looks.stack}>
      {pieces.map(function showPiece({ shape, framed }, turn) {
        const liftOfPiece = lift.interpolate({
          inputRange: [turn, turn + 0.35, turn + 0.65, turn + 1],
          outputRange: [0, -LIFT, -LIFT, 0],
          extrapolate: 'clamp',
        })

        return (
          <Animated.View
            key={shape}
            style={[
              looks.stackPlace,
              placeLooks[shape],
              { transform: [{ translateY: liftOfPiece }] },
            ]}
          >
            <IdentityPiece
              framed={framed}
              shape={shape}
              style={[looks.lying, shape == 'back' && looks.lyingBack]}
              width={STACK_WIDTHS[shape]}
            />
          </Animated.View>
        )
      })}

      {mark != null && <View style={looks.stackMark}>{mark}</View>}
    </View>
  )
}

// Counts from 0 to the number of pieces, and starts again.
function useTurns(isTurning: boolean, turnCount: number): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const isMoving = isTurning && isMotionReduced == false
  const [turns] = useState(function createTurns() {
    return new Animated.Value(0)
  })

  useEffect(
    function takeTurns() {
      if (isMoving == false) {
        return
      }

      const loop = Animated.loop(
        Animated.timing(turns, {
          toValue: turnCount,
          duration: turnCount * TURN_MILLISECONDS,
          easing: Easing.linear,
          useNativeDriver: canUseNativeDriver(),
        }),
      )

      loop.start()

      return function stopTurns() {
        loop.stop()
        turns.setValue(0)
      }
    },
    [isMoving, turnCount, turns],
  )

  return turns
}

const LIFT = 7
const TURN_MILLISECONDS = 1100
const STACK_WIDTHS: Readonly<Record<PieceShape, number>> = {
  front: 190,
  back: 190,
  page: 178,
  face: 88,
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    plate: {
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.border,
      borderCurve: 'continuous',
      backgroundColor: theme.card,
    },
    fill: {
      ...StyleSheet.absoluteFill,
    },
    wholePicture: {
      position: 'absolute',
      transformOrigin: 'top left',
    },
    stack: {
      width: 264,
      height: 172,
    },
    stackPlace: {
      position: 'absolute',
    },
    stackBack: {
      start: 26,
      top: 6,
    },
    stackFront: {
      start: 2,
      top: 34,
      zIndex: 1,
    },
    stackFace: {
      start: 170,
      top: 48,
      zIndex: 2,
    },
    lying: {
      transform: [{ rotate: '-4deg' }],
      boxShadow: theme.panelShadow,
    },
    lyingBack: {
      transform: [{ rotate: '5deg' }],
    },
    stackMark: {
      position: 'absolute',
      start: 232,
      top: 28,
      zIndex: 3,
    },
  })

  return looks
}

prepareLooks(describeLooks)

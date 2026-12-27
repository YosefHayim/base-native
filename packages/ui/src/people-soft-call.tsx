import { type ComponentProps, type ReactNode, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import Svg from 'react-native-svg'
import type { CallFrame, PersonOnCallProps } from './people-look'
import {
  showClosedEyes,
  showHalfClosedEyes,
  useLiveMotion,
} from './people-soft-motion'
import {
  LipGlint,
  MOUTH_LINE,
  OpenedMouth,
  TalkingLowerLip,
  TalkingUpperLip,
} from './people-soft-mouth'
import { PersonPaints, usePaints } from './people-soft-paints'
import {
  AgeLines,
  Beard,
  Brows,
  ClosedEyes,
  Clothes,
  Cover,
  CoverShadow,
  EyeLids,
  EyeSockets,
  EyeWhites,
  Glasses,
  HairBehind,
  HairInFront,
  HalfClosedEyes,
  Irises,
  Neck,
  Nose,
  type PartProps,
  Skull,
} from './people-soft-parts'
import { readSoftPerson, type SoftPerson } from './people-soft-person'

// The part of the drawing sheet that fills the picture.
interface SheetFrame {
  x: number
  y: number
  width: number
  height: number
}

const FRAMES: Record<CallFrame, SheetFrame> = {
  screen: { x: 30, y: -84, width: 190, height: 417.5 },
  tile: { x: 47, y: 4, width: 146, height: 205 },
}

const NECK = { x: 120, y: 168 }
const BODY_RISE = -7

// The same drawing as the still portrait, cut into layers that move a little
// against each other. That turns the head.
export function SoftPersonOnCall({
  person: described,
  frame: frameName,
  isTalking,
}: PersonOnCallProps) {
  const person = readSoftPerson(described)
  const frame = FRAMES[frameName]
  const motion = useLiveMotion(isTalking)
  const [room, setRoom] = useState({ width: 0, height: 0 })

  // The drawing covers the room, as a camera picture does.
  const unit = Math.max(room.width / frame.width, room.height / frame.height)
  const sideRoom = (room.width - frame.width * unit) / 2
  const topRoom = (room.height - frame.height * unit) / 2

  function placeOrigin(sheetX: number, sheetY: number): string {
    const originX = sideRoom + (sheetX - frame.x) * unit
    const originY = topRoom + (sheetY - frame.y) * unit

    return `${originX}px ${originY}px`
  }

  function moveBetween(value: Animated.Value, range: [number, number]) {
    const [lowest, highest] = range

    return value.interpolate({
      inputRange: [0, 1],
      outputRange: [lowest * unit, highest * unit],
    })
  }

  const headLook = {
    transformOrigin: placeOrigin(NECK.x, NECK.y),
    transform: [
      { translateX: moveBetween(motion.sway, [0, 1.6]) },
      { translateY: moveBetween(motion.breath, [0.9, 0]) },
      { translateY: moveBetween(motion.nod, [0, 1.3]) },
      {
        rotate: motion.sway.interpolate({
          inputRange: [-1, 1],
          outputRange: [`${person.lean - 1.7}deg`, `${person.lean + 1.7}deg`],
        }),
      },
    ],
  }
  // Breathing out lowers the body. Raising it would show an edge under it.
  const bodyLook = {
    transform: [{ translateY: moveBetween(motion.breath, [1.5, 0]) }],
  }
  const faceLook = {
    transform: [
      { translateX: moveBetween(motion.sway, [0, 1.7]) },
      { translateY: moveBetween(motion.nod, [0, 0.8]) },
    ],
  }
  const frontHairLook = {
    transform: [{ translateX: moveBetween(motion.sway, [0, 0.5]) }],
  }
  const gazeLook = {
    transform: [{ translateX: moveBetween(motion.gaze, [0, 1.9]) }],
  }
  const mouthLook = {
    transformOrigin: placeOrigin(120, MOUTH_LINE),
    transform: [
      {
        scaleX: motion.narrowMouth.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0.9],
        }),
      },
    ],
  }
  const lowerLipLook = {
    transformOrigin: placeOrigin(120, MOUTH_LINE),
    transform: [
      {
        scaleY: motion.openMouth.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 2.1],
        }),
      },
    ],
  }
  const openedMouthLook = {
    transformOrigin: placeOrigin(120, MOUTH_LINE),
    opacity: motion.openMouth.interpolate({
      inputRange: [0, 0.08, 0.16],
      outputRange: [0, 0, 1],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        scaleY: motion.openMouth.interpolate({
          inputRange: [0, 1],
          outputRange: [0.12, 1],
        }),
      },
    ],
  }
  const glintLook = {
    transform: [{ translateY: moveBetween(motion.openMouth, [0, 7.4]) }],
  }

  function measureRoom({ nativeEvent }: LayoutChangeEvent) {
    const { width, height } = nativeEvent.layout

    setRoom({ width, height })
  }

  return (
    <View aria-hidden style={looks.whole} onLayout={measureRoom}>
      <Animated.View style={[looks.whole, headLook]}>
        <Layer frame={frame} parts={[HairBehind]} person={person} />
      </Animated.View>

      <Animated.View style={[looks.whole, bodyLook]}>
        <Layer
          frame={{ ...frame, y: frame.y - BODY_RISE }}
          parts={[Neck, Clothes]}
          person={person}
        />
      </Animated.View>

      <Animated.View style={[looks.whole, headLook]}>
        <Layer frame={frame} parts={[Skull, Beard]} person={person} />

        <Animated.View style={[looks.whole, faceLook]}>
          <Layer
            frame={frame}
            parts={[EyeSockets, AgeLines, EyeWhites]}
            person={person}
          />
          <Moving look={gazeLook}>
            <Layer frame={frame} parts={[Irises]} person={person} />
          </Moving>
          <Layer frame={frame} parts={[EyeLids, Brows, Nose]} person={person} />

          <Moving look={mouthLook}>
            <Moving look={lowerLipLook}>
              <Layer frame={frame} parts={[TalkingLowerLip]} person={person} />
            </Moving>
            <Moving look={openedMouthLook}>
              <Layer frame={frame} parts={[OpenedMouth]} person={person} />
            </Moving>
            <Moving look={glintLook}>
              <Layer frame={frame} parts={[LipGlint]} person={person} />
            </Moving>
            <Layer frame={frame} parts={[TalkingUpperLip]} person={person} />
          </Moving>

          <Moving look={{ opacity: showHalfClosedEyes(motion.closedEyes) }}>
            <Layer frame={frame} parts={[HalfClosedEyes]} person={person} />
          </Moving>
          <Moving look={{ opacity: showClosedEyes(motion.closedEyes) }}>
            <Layer frame={frame} parts={[ClosedEyes]} person={person} />
          </Moving>
        </Animated.View>

        <Moving look={frontHairLook}>
          <Layer
            frame={frame}
            parts={[CoverShadow, HairInFront, Cover]}
            person={person}
          />
        </Moving>
        <Moving look={faceLook}>
          <Layer frame={frame} parts={[Glasses]} person={person} />
        </Moving>
      </Animated.View>
    </View>
  )
}

interface MovingProps {
  look: ComponentProps<typeof Animated.View>['style']
  children: ReactNode
}

function Moving({ look, children }: MovingProps) {
  return <Animated.View style={[looks.whole, look]}>{children}</Animated.View>
}

interface LayerProps {
  person: SoftPerson
  frame: SheetFrame
  // From the bottom to the top.
  parts: readonly ((props: PartProps) => ReactNode)[]
}

function Layer({ person, frame, parts }: LayerProps) {
  const paints = usePaints()

  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={looks.whole}
      viewBox={`${frame.x} ${frame.y} ${frame.width} ${frame.height}`}
      width="100%"
    >
      <PersonPaints paints={paints} person={person} />
      {parts.map(function drawPart(Part) {
        return (
          <Part detail="all" key={Part.name} paints={paints} person={person} />
        )
      })}
    </Svg>
  )
}

const looks = StyleSheet.create({
  whole: {
    ...StyleSheet.absoluteFill,
  },
})

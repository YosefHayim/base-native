import type { ReactNode } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg from 'react-native-svg'

import { useBlinking } from './people-blink'
import { useLivePose, useSpokenSound } from './people-cut-motion'
import {
  ClosedLids,
  EyeWhites,
  HairBehind,
  HairInFront,
  Head,
  Irises,
  LowerLids,
  Mouth,
  MouthPieces,
  Neck,
  NoseAndBrows,
  UpperLids,
  WornClothes,
  WornGlasses,
  YearsAndFreckles,
} from './people-cut-parts'
import { type CutPerson, readCutPerson } from './people-cut-person'
import { LeaningHead, TurnedFace } from './people-cut-picture'
import { SPOKEN_MOUTHS, type SpokenSound } from './people-cut-speech'
import {
  PERSON_IN_PICTURE,
  type PersonFrame,
  usePersonFraming,
  writeViewBox,
} from './people-framing'
import type { CallFrame, PersonOnCallProps } from './people-look'

const FRAMES: Record<CallFrame, PersonFrame> = {
  screen: { left: 7, top: -60, width: 200, height: 350 },
  tile: { left: 10, top: -28, width: 180, height: 253 },
}

// The same cuts as the still picture, in layers that move against each other.
export function CutPersonOnCall({
  person: described,
  frame: frameName,
  isTalking,
}: PersonOnCallProps) {
  const person = readCutPerson(described)
  const frame = FRAMES[frameName]
  const { unit, placeOrigin, measureRoom } = usePersonFraming(frame)
  const viewBox = writeViewBox(frame)
  const pose = useLivePose()
  const { face, closedness, hasLids } = useBlinking()
  const sound = useSpokenSound(isTalking)

  // Breathing out lowers the body. Raising it would show an edge under it.
  const sink = pose.breath.interpolate({
    inputRange: [0, 1],
    outputRange: [1.2 * unit, 0],
  })
  const bodyLook = { transform: [{ translateY: sink }] }
  // A head turns on the neck.
  const headLook = {
    transformOrigin: placeOrigin(99, 162),
    transform: [
      { translateX: moveSideways(pose.turn, 2 * unit) },
      { translateY: sink },
      {
        rotate: pose.turn.interpolate({
          inputRange: [-1, 1],
          outputRange: ['-1.8deg', '1.8deg'],
        }),
      },
    ],
  }
  const faceLook = {
    transform: [{ translateX: moveSideways(pose.turn, 1.2 * unit) }],
  }
  const gazeLook = {
    transform: [{ translateX: moveSideways(pose.gaze, 2.3 * unit) }],
  }

  return (
    <View
      aria-hidden={true}
      collapsable={false}
      ref={face}
      style={styles.whole}
      onLayout={measureRoom}
    >
      <Animated.View style={[styles.whole, headLook]}>
        <Layer person={person} viewBox={viewBox}>
          <HairBehind person={person} />
        </Layer>
      </Animated.View>

      <Animated.View style={[styles.whole, bodyLook]}>
        <Sheet viewBox={viewBox}>
          <Neck person={person} />
          <WornClothes person={person} />
        </Sheet>
      </Animated.View>

      <Animated.View style={[styles.whole, headLook]}>
        <Layer person={person} viewBox={viewBox}>
          <Head person={person} />
        </Layer>

        <Animated.View style={[styles.whole, faceLook]}>
          <FaceLayer person={person} viewBox={viewBox}>
            <YearsAndFreckles person={person} />
            <LowerLids person={person} />
            <NoseAndBrows person={person} />
            <EyeWhites person={person} />
          </FaceLayer>
          <Animated.View style={[styles.whole, gazeLook]}>
            <FaceLayer person={person} viewBox={viewBox}>
              <Irises person={person} />
            </FaceLayer>
          </Animated.View>
          <FaceLayer person={person} viewBox={viewBox}>
            <UpperLids person={person} />
          </FaceLayer>
          {hasLids && (
            <Animated.View style={[styles.whole, { opacity: closedness }]}>
              <FaceLayer person={person} viewBox={viewBox}>
                <ClosedLids person={person} />
              </FaceLayer>
            </Animated.View>
          )}
          <FaceLayer person={person} viewBox={viewBox}>
            <TalkingMouth person={person} sound={sound} />
            <WornGlasses person={person} />
          </FaceLayer>
        </Animated.View>

        <Layer person={person} viewBox={viewBox}>
          <HairInFront person={person} />
        </Layer>
      </Animated.View>
    </View>
  )
}

function moveSideways(value: Animated.Value, points: number) {
  return value.interpolate({
    inputRange: [-1, 1],
    outputRange: [-points, points],
  })
}

interface TalkingMouthProps {
  person: CutPerson
  sound: SpokenSound
}

function TalkingMouth({ person, sound }: TalkingMouthProps) {
  if (sound == 'none') {
    return <Mouth person={person} />
  }

  return <MouthPieces pieces={SPOKEN_MOUTHS[sound]} skin={person.skin} />
}

interface SheetProps {
  viewBox: string
  children: ReactNode
}

function Sheet({ viewBox, children }: SheetProps) {
  return (
    <Svg
      height="100%"
      preserveAspectRatio={PERSON_IN_PICTURE}
      style={styles.whole}
      viewBox={viewBox}
      width="100%"
    >
      {children}
    </Svg>
  )
}

interface LayerProps extends SheetProps {
  person: CutPerson
}

function Layer({ person, viewBox, children }: LayerProps) {
  return (
    <Sheet viewBox={viewBox}>
      <LeaningHead person={person}>{children}</LeaningHead>
    </Sheet>
  )
}

function FaceLayer({ person, viewBox, children }: LayerProps) {
  return (
    <Layer person={person} viewBox={viewBox}>
      <TurnedFace person={person}>{children}</TurnedFace>
    </Layer>
  )
}

const styles = StyleSheet.create({
  whole: {
    ...StyleSheet.absoluteFill,
  },
})

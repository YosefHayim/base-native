import type { ReactNode } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg from 'react-native-svg'

import { useBlinking, useLivePose, useSpokenSound } from './people-cut-motion'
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
import type { CallFrame, PersonOnCallProps } from './people-look'

interface CallView {
  // The part of the drawing that fills the picture.
  viewBox: string
  // Where the neck is in it. A head turns there.
  neck: string
  // How far a full move goes, in points.
  reach: number
}

const CALL_VIEWS: Record<CallFrame, CallView> = {
  screen: { viewBox: '7 -150 200 440', neck: '46% 71%', reach: 1 },
  tile: { viewBox: '10 -28 180 253', neck: '50% 76%', reach: 0.35 },
}

// The same cuts as the still picture, in layers that move against each other.
export function CutPersonOnCall({
  person: described,
  frame,
  isTalking,
}: PersonOnCallProps) {
  const person = readCutPerson(described)
  const { viewBox, neck, reach } = CALL_VIEWS[frame]
  const pose = useLivePose()
  const { face, closedness, hasLids } = useBlinking()
  const sound = useSpokenSound(isTalking)

  // Breathing out lowers the body. Raising it would show an edge under it.
  const sink = pose.breath.interpolate({
    inputRange: [0, 1],
    outputRange: [2.4 * reach, 0],
  })
  const bodyLook = { transform: [{ translateY: sink }] }
  const headLook = {
    transformOrigin: neck,
    transform: [
      { translateX: moveSideways(pose.turn, 4 * reach) },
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
    transform: [{ translateX: moveSideways(pose.turn, 2.4 * reach) }],
  }
  const gazeLook = {
    transform: [{ translateX: moveSideways(pose.gaze, 4.6 * reach) }],
  }

  return (
    <View aria-hidden={true} collapsable={false} ref={face} style={looks.whole}>
      <Animated.View style={[looks.whole, headLook]}>
        <Layer person={person} viewBox={viewBox}>
          <HairBehind person={person} />
        </Layer>
      </Animated.View>

      <Animated.View style={[looks.whole, bodyLook]}>
        <Sheet viewBox={viewBox}>
          <Neck person={person} />
          <WornClothes person={person} />
        </Sheet>
      </Animated.View>

      <Animated.View style={[looks.whole, headLook]}>
        <Layer person={person} viewBox={viewBox}>
          <Head person={person} />
        </Layer>

        <Animated.View style={[looks.whole, faceLook]}>
          <FaceLayer person={person} viewBox={viewBox}>
            <YearsAndFreckles person={person} />
            <LowerLids person={person} />
            <NoseAndBrows person={person} />
            <EyeWhites person={person} />
          </FaceLayer>
          <Animated.View style={[looks.whole, gazeLook]}>
            <FaceLayer person={person} viewBox={viewBox}>
              <Irises person={person} />
            </FaceLayer>
          </Animated.View>
          <FaceLayer person={person} viewBox={viewBox}>
            <UpperLids person={person} />
          </FaceLayer>
          {hasLids && (
            <Animated.View style={[looks.whole, { opacity: closedness }]}>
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
      preserveAspectRatio="xMidYMid slice"
      style={looks.whole}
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

const looks = StyleSheet.create({
  whole: {
    ...StyleSheet.absoluteFill,
  },
})

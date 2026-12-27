import type { ReactNode } from 'react'
import { Animated, StyleSheet } from 'react-native'
import Svg, { G, Path, Rect } from 'react-native-svg'

import { useBlinking } from './people-cut-motion'
import {
  ClosedLids,
  EyeWhites,
  HairBehind,
  HairInFront,
  Head,
  Irises,
  LowerLids,
  Mouth,
  Neck,
  NoseAndBrows,
  type PartProps,
  SmallEyes,
  SmallMouth,
  UpperLids,
  WornClothes,
  WornGlasses,
  YearsAndFreckles,
} from './people-cut-parts'
import type { CutPerson } from './people-cut-person'

const WHOLE_BUST = '11 4 180 180'
// Closer, so a face is large enough to be known on 24 points.
const CLOSE_UP = '24 13 154 154'

// A round picture is short, so the shoulders come up into it.
const NECK_RISE = -9
const CLOTHES_RISE = -17

// The edge of the window's light on the wall.
const LIT_WALL = 'M0 0L118 0L26 200L0 200Z'

// Few parts, because on 24 points nobody sees the rest.
export function SmallPicture({ person }: PartProps) {
  return (
    <Svg height="100%" viewBox={CLOSE_UP} width="100%">
      <Rect fill={person.backdrop.lit} height={200} width={200} />
      <HairBehindAndBody person={person} />
      <LeaningHead person={person}>
        <Head person={person} />
        <TurnedFace person={person}>
          <NoseAndBrows person={person} />
          <SmallEyes person={person} />
          <SmallMouth person={person} />
          <WornGlasses person={person} />
        </TurnedFace>
        <HairInFront person={person} />
      </LeaningHead>
    </Svg>
  )
}

interface PictureProps extends PartProps {
  // Only a large face has room for the lines under the eyes.
  hasLowerLids: boolean
}

export function StillPicture({ person, hasLowerLids }: PictureProps) {
  return (
    <Svg height="100%" viewBox={WHOLE_BUST} width="100%">
      <WallAndBody person={person} />
      <LeaningHead person={person}>
        <HeadWithEyes hasLowerLids={hasLowerLids} person={person} />
        <MouthAndHair person={person} />
      </LeaningHead>
    </Svg>
  )
}

// The lids lie between the eyes and the glasses or the hair.
export function BlinkingPicture({ person, hasLowerLids }: PictureProps) {
  const closedness = useBlinking()

  return (
    <>
      <Svg height="100%" viewBox={WHOLE_BUST} width="100%">
        <WallAndBody person={person} />
        <LeaningHead person={person}>
          <HeadWithEyes hasLowerLids={hasLowerLids} person={person} />
        </LeaningHead>
      </Svg>

      <Animated.View style={[StyleSheet.absoluteFill, { opacity: closedness }]}>
        <Svg height="100%" viewBox={WHOLE_BUST} width="100%">
          <LeaningHead person={person}>
            <TurnedFace person={person}>
              <ClosedLids person={person} />
            </TurnedFace>
          </LeaningHead>
        </Svg>
      </Animated.View>

      <Svg
        height="100%"
        style={StyleSheet.absoluteFill}
        viewBox={WHOLE_BUST}
        width="100%"
      >
        <LeaningHead person={person}>
          <MouthAndHair person={person} />
        </LeaningHead>
      </Svg>
    </>
  )
}

interface MovedPartProps {
  person: CutPerson
  children: ReactNode
}

export function LeaningHead({ person, children }: MovedPartProps) {
  return <G transform={`rotate(${person.lean} 100 160)`}>{children}</G>
}

// Heads don't all look the same way. The light stays where it is.
export function TurnedFace({ person, children }: MovedPartProps) {
  return <G x={person.turn}>{children}</G>
}

function WallAndBody({ person }: PartProps) {
  return (
    <>
      <Rect fill={person.backdrop.wall} height={200} width={200} />
      <Path d={LIT_WALL} fill={person.backdrop.lit} />
      <HairBehindAndBody person={person} />
    </>
  )
}

function HairBehindAndBody({ person }: PartProps) {
  return (
    <>
      <LeaningHead person={person}>
        <HairBehind person={person} />
      </LeaningHead>
      <G y={NECK_RISE}>
        <Neck person={person} />
      </G>
      <G y={CLOTHES_RISE}>
        <WornClothes person={person} />
      </G>
    </>
  )
}

function HeadWithEyes({ person, hasLowerLids }: PictureProps) {
  return (
    <>
      <Head person={person} />
      <TurnedFace person={person}>
        <YearsAndFreckles person={person} />
        {hasLowerLids && <LowerLids person={person} />}
        <NoseAndBrows person={person} />
        <EyeWhites person={person} />
        <Irises person={person} />
        <UpperLids person={person} />
      </TurnedFace>
    </>
  )
}

function MouthAndHair({ person }: PartProps) {
  return (
    <>
      <TurnedFace person={person}>
        <Mouth person={person} />
        <WornGlasses person={person} />
      </TurnedFace>
      <HairInFront person={person} />
    </>
  )
}

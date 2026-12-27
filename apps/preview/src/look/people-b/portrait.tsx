import type { ReactNode } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, { G, Path, Rect } from 'react-native-svg'

import { useBlinking } from './blinking'
import {
  BehindFigure,
  BodyFigure,
  ClosedLids,
  EyeWhites,
  HeadFigure,
  Irises,
  MouthFigure,
  OverFigure,
  SmallEyes,
  SmallMouth,
  UpperLids,
} from './figure'
import { paleLips, SKINS } from './palette'
import { type Person, pickPerson } from './person'

interface PortraitProps {
  person: Person
  side: number
  // Only for a few large faces. A long list saves the work.
  blinks?: boolean
}

interface NameAvatarProps {
  name: string
  side: number
  blinks?: boolean
}

interface PersonProps {
  person: Person
}

// Below this many points a face keeps only what can still be seen.
const LARGEST_SMALL_SIDE = 30

// A round frame is short, so the shoulders come up into it.
const RAISED_SHOULDERS = 'translate(0 -9)'

const FRAME = '15 5 172 172'
// Closer, so a face is large enough to be known on 24 points.
const SMALL_FRAME = '24 13 154 154'

// The same name always gives the same face.
export function NameAvatar({ name, side, blinks = false }: NameAvatarProps) {
  return <Portrait blinks={blinks} person={pickPerson(name)} side={side} />
}

export function Portrait({ person, side, blinks = false }: PortraitProps) {
  const round = { width: side, height: side, borderRadius: side / 2 }

  return (
    <View aria-hidden={true} style={[looks.round, round]}>
      <PortraitPicture
        blinks={blinks}
        isSmall={side <= LARGEST_SMALL_SIDE}
        person={person}
      />
    </View>
  )
}

interface PortraitPictureProps {
  person: Person
  isSmall: boolean
  blinks: boolean
}

function PortraitPicture({ person, isSmall, blinks }: PortraitPictureProps) {
  if (isSmall) {
    return <SmallPortrait person={person} />
  }

  if (blinks) {
    return <BlinkingPortrait person={person} />
  }

  return (
    <Svg height="100%" viewBox={FRAME} width="100%">
      <WallAndShoulders person={person} />
      <Leaning person={person}>
        <FaceWithEyes person={person} />
        <MouthAndHair person={person} />
      </Leaning>
    </Svg>
  )
}

function SmallPortrait({ person }: PersonProps) {
  return (
    <Svg height="100%" viewBox={SMALL_FRAME} width="100%">
      <Rect fill={person.backdrop.lit} height={200} width={200} />
      <Shoulders person={person} />
      <Leaning person={person}>
        <HeadFigure detail="few" person={person} />
        <SmallEyes person={person} />
        <SmallMouth mouth={person.mouth} skin={readMouthSkin(person)} />
        <OverFigure person={person} />
      </Leaning>
    </Svg>
  )
}

// The lids lie between the eyes and the glasses or the hair.
function BlinkingPortrait({ person }: PersonProps) {
  const closedness = useBlinking()

  return (
    <>
      <Svg height="100%" viewBox={FRAME} width="100%">
        <WallAndShoulders person={person} />
        <Leaning person={person}>
          <FaceWithEyes person={person} />
        </Leaning>
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: closedness }]}>
        <Svg height="100%" viewBox={FRAME} width="100%">
          <Leaning person={person}>
            <ClosedLids person={person} />
          </Leaning>
        </Svg>
      </Animated.View>
      <Svg
        height="100%"
        style={StyleSheet.absoluteFill}
        viewBox={FRAME}
        width="100%"
      >
        <Leaning person={person}>
          <MouthAndHair person={person} />
        </Leaning>
      </Svg>
    </>
  )
}

interface LeaningProps {
  person: Person
  children: ReactNode
}

function Leaning({ person, children }: LeaningProps) {
  return <G transform={`rotate(${person.lean} 100 160)`}>{children}</G>
}

function WallAndShoulders({ person }: PersonProps) {
  return (
    <>
      <Rect fill={person.backdrop.wall} height={200} width={200} />
      <Path d="M0 0L118 0L26 200L0 200Z" fill={person.backdrop.lit} />
      <Shoulders person={person} />
    </>
  )
}

function Shoulders({ person }: PersonProps) {
  return (
    <>
      <Leaning person={person}>
        <BehindFigure person={person} />
      </Leaning>
      <G transform={RAISED_SHOULDERS}>
        <BodyFigure person={person} />
      </G>
    </>
  )
}

function FaceWithEyes({ person }: PersonProps) {
  return (
    <>
      <HeadFigure person={person} />
      <EyeWhites person={person} />
      <Irises person={person} />
      <UpperLids person={person} />
    </>
  )
}

function MouthAndHair({ person }: PersonProps) {
  return (
    <>
      <MouthFigure mouth={person.mouth} skin={readMouthSkin(person)} />
      <OverFigure person={person} />
    </>
  )
}

function readMouthSkin(person: Person) {
  const skin = SKINS[person.skin]

  if (person.hasPaleLips) {
    return paleLips(skin)
  }

  return skin
}

const looks = StyleSheet.create({
  round: {
    overflow: 'hidden',
    flexShrink: 0,
  },
})

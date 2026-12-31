import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT } from '../design/light-and-shade'
import {
  BASE_SIDE,
  BASE_TOP,
  GLASS,
  GLASS_FOOT,
  GLASS_GLINT,
  GLASS_SHINE,
  HEART,
  HEART_CRACK,
  HEART_EDGE,
  HEART_SHINE,
  KNOB,
  KNOB_NECK,
  PLATE,
  PLATE_SIDE,
  SHADOW,
} from './illustration-favorites-outlines'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readJump,
  readSwing,
  readVisit,
} from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const HEART_MIDDLE = { x: 134, y: 114 }

const HEART_IS_UP = {
  leaves: { start: 1, end: 2.6 },
  returns: { start: 5.6, end: 7.4 },
}

const floatingHeart: Moves = {
  moveY(seconds) {
    return -11 * readVisit(seconds, HEART_IS_UP)
  },
  turn(seconds) {
    return readSwing(seconds, { start: 1.2, end: 7.6, size: 7, swings: 2 })
  },
}

function readBeat(seconds: number, start: number) {
  const firstHalf = { start, end: start + 0.24, height: 0.09 }
  const secondHalf = { start: start + 0.26, end: start + 0.56, height: 0.055 }

  // A jump goes up, and up is negative.
  return -readJump(seconds, firstHalf) - readJump(seconds, secondHalf)
}

const beatingHeart: Moves = {
  stretch(seconds) {
    return 1 + readBeat(seconds, 3) + readBeat(seconds, 4.2)
  },
}

const fadingShade: Moves = {
  fade(seconds) {
    return 1 - 0.45 * readVisit(seconds, HEART_IS_UP)
  },
}

const poundingHeart: Moves = {
  stretch(seconds) {
    return 1 + 1.5 * readBeat(seconds, 0) + 1.5 * readBeat(seconds, 0.6)
  },
}

const liftedGlass: Moves = {
  moveY(seconds) {
    const hop = readJump(seconds, { start: 0.05, end: 0.6, height: 13 })
    const bounce = readJump(seconds, { start: 0.6, end: 0.85, height: 3 })

    return hop + bounce
  },
}

// A cracked heart loses its height and only finds it again slowly.
const sinkingHeart: Moves = {
  moveY(seconds) {
    const isDown = readVisit(seconds, {
      leaves: { start: 0, end: 0.3 },
      returns: { start: 0.6, end: 1.15 },
    })

    return 9 * isDown
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0.1, end: 1.15, size: 12, swings: 2 })
  },
}

const calmHeart: Moves = {}

// A stretch in only one direction would squash the heart.
const ACROSS = 90

function FavoritesPicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  const design = useDesign()
  let fallingHeart = calmHeart
  let answeringBeat = poundingHeart

  if (isRefused) {
    fallingHeart = sinkingHeart
    answeringBeat = calmHeart
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Surface
          color={design.border}
          direction="across"
          light={[0.05, 0.4, 0.5, 0.4, 0.1, -0.15, -0.25]}
          path={BASE_SIDE}
        />
        <Surface color={design.border} light={[0.7, 0.2]} path={BASE_TOP} />
        <Surface
          color={design.border}
          direction="across"
          light={[0, 0.35, 0.45, 0.35, 0.05, -0.2, -0.3]}
          path={PLATE_SIDE}
        />
        <Surface color={design.border} light={[0.6, 0.1]} path={PLATE} />
      </Drawing>

      <Moving story={fadingShade}>
        <Drawing>
          <Glow radiusX={32} radiusY={13} strength={0.4} x={134} y={156} />
        </Drawing>
      </Moving>

      <Moving answer={fallingHeart} pivot={HEART_MIDDLE} story={floatingHeart}>
        <Moving
          answer={answeringBeat}
          hinge={ACROSS}
          pivot={HEART_MIDDLE}
          story={beatingHeart}
        >
          <Moving
            answer={answeringBeat}
            pivot={HEART_MIDDLE}
            story={beatingHeart}
          >
            <Heart
              accent={accent}
              accentInk={accentInk}
              isCracked={isRefused}
            />
          </Moving>
        </Moving>
      </Moving>

      <Moving answer={liftedGlass}>
        <GlassBell isDetailed={isDetailed} />
      </Moving>
    </>
  )
}

interface HeartProps {
  accent: string
  accentInk: string
  isCracked: boolean
}

function Heart({ accent, accentInk, isCracked }: HeartProps) {
  return (
    <Drawing>
      <Surface
        color={accent}
        direction="across"
        light={[0.45, 0.2, -0.1, 0]}
        path={HEART_EDGE}
      />
      <Path d={HEART} fill={accent} stroke={accent} strokeWidth={0.6} />
      <Surface direction="round" light={[0.5, 0.18, 0, -0.1]} path={HEART} />
      <Path {...FINE_LINE} d={HEART_SHINE} stroke={LIGHT} strokeOpacity={0.5} />

      {isCracked && (
        <Path
          {...FINE_LINE}
          d={HEART_CRACK}
          stroke={accentInk}
          strokeLinejoin="round"
          strokeWidth={3}
        />
      )}
    </Drawing>
  )
}

interface GlassBellProps {
  isDetailed: boolean
}

function GlassBell({ isDetailed }: GlassBellProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Path
        d={GLASS}
        fill={design.ring}
        fillOpacity={0.1}
        stroke={design.ring}
        strokeOpacity={0.35}
      />
      <Surface
        direction="across"
        light={[0.5, 0.08, 0, 0.04, -0.1]}
        path={GLASS}
      />
      <Path
        d={GLASS_FOOT}
        fill="none"
        stroke={design.ring}
        strokeOpacity={0.6}
        strokeWidth={1.6}
      />
      <Path {...FINE_LINE} d={GLASS_SHINE} stroke={LIGHT} strokeOpacity={0.8} />

      {isDetailed && (
        <Path
          {...FINE_LINE}
          d={GLASS_GLINT}
          stroke={LIGHT}
          strokeOpacity={0.45}
          strokeWidth={2}
        />
      )}

      <Surface
        color={design.switchTrack}
        direction="across"
        light={[0.4, -0.2]}
        path={KNOB_NECK}
      />
      <Surface
        color={design.border}
        direction="round"
        light={[0.8, 0.4, 0, -0.25]}
        path={KNOB}
      />
    </Drawing>
  )
}

const FINE_LINE = {
  fill: 'none',
  strokeLinecap: 'round',
  strokeWidth: 4,
} as const

// A heart under a glass bell floats up, beats twice, and sinks back.
export const favoritesScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: [floatingHeart, beatingHeart, fadingShade],
  answerMoves: [poundingHeart, liftedGlass, calmHeart, sinkingHeart],
  Picture: FavoritesPicture,
}

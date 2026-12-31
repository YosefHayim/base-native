import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readShare,
  readSwing,
  readVisit,
} from './illustration-motion'
import {
  DROP,
  DROP_SHINE,
  LEFT_LEAF,
  LEFT_LEAF_RIB,
  LEFT_LEAF_UNDER,
  LEFT_WILTED_LEAF,
  LEFT_WILTED_LEAF_RIB,
  LEFT_WILTED_LEAF_UNDER,
  POT,
  POT_LIP,
  POT_RIM,
  POT_SHADE,
  RIGHT_LEAF,
  RIGHT_LEAF_RIB,
  RIGHT_LEAF_UNDER,
  RIGHT_WILTED_LEAF,
  RIGHT_WILTED_LEAF_RIB,
  RIGHT_WILTED_LEAF_UNDER,
  SHADOW,
  SOIL,
  SOIL_CRUMBS,
  STEM,
  STEM_SHINE,
} from './illustration-plant-outlines'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const STEM_FOOT = { x: 139, y: 125 }
const LEFT_LEAF_FOOT = { x: 138, y: 90 }
const RIGHT_LEAF_FOOT = { x: 138, y: 84 }

const DROP_FALLS = { start: 1.5, end: 2.1 }
const HEIGHT_OF_THE_FALL = 36

const fallingDrop: Moves = {
  moveY(seconds) {
    if (seconds < 1.2) {
      return 0
    }

    const fallen = readShare(seconds, DROP_FALLS)

    return HEIGHT_OF_THE_FALL * (fallen * fallen - 1)
  },
  fade(seconds) {
    const appears = readShare(seconds, { start: 1.25, end: 1.5 })
    const bursts = readShare(seconds, { start: 2.1, end: 2.16 })

    return appears - bursts
  },
}

// The drop bends the leaf, and the leaf springs back.
const bentLeaf: Moves = {
  turn(seconds) {
    const push = { start: 2.08, end: 4, size: -15, swings: 2.5 }

    return readSwing(seconds, push)
  },
}

// Then the sprout stands up a little taller, and sways.
const growingSprout: Moves = {
  stretch(seconds) {
    const isTall = readVisit(seconds, {
      leaves: { start: 3, end: 4.4 },
      returns: { start: 6.6, end: 8.6 },
    })

    return 1 + 0.12 * isTall
  },
  turn(seconds) {
    return readSwing(seconds, { start: 3.4, end: 8, size: 4, swings: 3 })
  },
}

const springingSprout: Moves = {
  stretch(seconds) {
    const push = { start: 0, end: 1.2, size: -0.22, swings: 2.5 }

    return 1 + readSwing(seconds, push)
  },
}

const flappingLeftLeaf: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 18, swings: 2.5 })
  },
}

const flappingRightLeaf: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: -18, swings: 2.5 })
  },
}

const tiredSprout: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 1.4, end: 7, size: 3, swings: 2 })
  },
}

function PlantPicture({ accent, isDetailed, isRefused }: SceneProps) {
  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Pot isDetailed={isDetailed} />
      </Drawing>

      {isRefused && (
        <Moving answer={springingSprout} pivot={STEM_FOOT} story={tiredSprout}>
          <Stem accent={accent} />
          <Leaf accent={accent} {...LEFT_WILTED} />
          <Leaf accent={accent} {...RIGHT_WILTED} />
        </Moving>
      )}

      {isRefused == false && (
        <Moving
          answer={springingSprout}
          pivot={STEM_FOOT}
          story={growingSprout}
        >
          <Stem accent={accent} />

          <Moving answer={flappingRightLeaf} pivot={RIGHT_LEAF_FOOT}>
            <Leaf accent={accent} {...RIGHT} />
          </Moving>

          <Moving
            answer={flappingLeftLeaf}
            pivot={LEFT_LEAF_FOOT}
            story={bentLeaf}
          >
            <Leaf accent={accent} {...LEFT} />
          </Moving>
        </Moving>
      )}

      {isRefused == false && (
        <Moving story={fallingDrop}>
          <Drop />
        </Moving>
      )}
    </>
  )
}

interface PotProps {
  isDetailed: boolean
}

function Pot({ isDetailed }: PotProps) {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        direction="across"
        light={ROUND}
        path={POT}
      />
      <Surface direction="down" light={[0, 0, -0.12]} path={POT} />
      <Surface direction="down" light={[-0.24, 0]} path={POT_SHADE} />
      <Surface
        color={design.border}
        direction="across"
        light={[0.1, 0.42, 0.66, 0.72, 0.54, 0.3, 0.06, -0.1, -0.2]}
        path={POT_RIM}
      />
      <Surface color={design.border} light={[0.8, 0.4]} path={POT_LIP} />
      <Surface color={design.viewerControl} light={[0, 0.26]} path={SOIL} />

      {isDetailed && (
        <Path
          d={SOIL_CRUMBS}
          stroke={LIGHT}
          strokeLinecap="round"
          strokeOpacity={0.3}
          strokeWidth={2.4}
        />
      )}

      <Glow radiusX={14} radiusY={5} strength={0.6} x={141} y={125} />
    </>
  )
}

interface StemProps {
  accent: string
}

function Stem({ accent }: StemProps) {
  return (
    <Drawing>
      <Path {...ROUND_LINE} d={STEM} stroke={accent} strokeWidth={5.4} />
      <Path
        {...ROUND_LINE}
        d={STEM_SHINE}
        stroke={LIGHT}
        strokeOpacity={0.3}
        strokeWidth={1.6}
      />
    </Drawing>
  )
}

interface LeafProps {
  accent: string
  face: string
  under: string
  rib: string
}

function Leaf({ accent, face, under, rib }: LeafProps) {
  return (
    <Drawing>
      <Surface color={accent} light={[0.42, 0.2, 0.1]} path={face} />
      <Surface color={accent} light={[0.16, 0, -0.12]} path={under} />
      <Path
        {...ROUND_LINE}
        d={rib}
        stroke={LIGHT}
        strokeOpacity={0.3}
        strokeWidth={1.4}
      />
    </Drawing>
  )
}

function Drop() {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.ring} light={[0.5, 0, -0.1]} path={DROP} />
      <Path
        {...ROUND_LINE}
        d={DROP_SHINE}
        stroke={LIGHT}
        strokeOpacity={0.8}
        strokeWidth={1.6}
      />
      <Path d={DROP} fill="none" stroke={SHADE} strokeOpacity={0.08} />
    </Drawing>
  )
}

const LEFT = { face: LEFT_LEAF, under: LEFT_LEAF_UNDER, rib: LEFT_LEAF_RIB }

const RIGHT = {
  face: RIGHT_LEAF,
  under: RIGHT_LEAF_UNDER,
  rib: RIGHT_LEAF_RIB,
}

const LEFT_WILTED = {
  face: LEFT_WILTED_LEAF,
  under: LEFT_WILTED_LEAF_UNDER,
  rib: LEFT_WILTED_LEAF_RIB,
}

const RIGHT_WILTED = {
  face: RIGHT_WILTED_LEAF,
  under: RIGHT_WILTED_LEAF_UNDER,
  rib: RIGHT_WILTED_LEAF_RIB,
}

const ROUND = [-0.04, 0.26, 0.52, 0.6, 0.44, 0.22, 0, -0.16, -0.26]

const ROUND_LINE = { fill: 'none', strokeLinecap: 'round' } as const

// A drop of water lands on a sprout, and the sprout stands up taller.
export const plantScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [fallingDrop, bentLeaf, growingSprout, tiredSprout],
  answerMoves: [springingSprout, flappingLeftLeaf, flappingRightLeaf],
  Picture: PlantPicture,
}

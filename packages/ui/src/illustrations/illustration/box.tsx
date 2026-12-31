import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import {
  breathingLongFlap,
  breathingShortFlap,
  driftingTag,
  fadingShadow,
  hoppingBox,
  swingingFlap,
} from './illustration-box-moves'
import {
  BACK_FLAP,
  BACK_FLAP_EDGE,
  CORNER,
  FRONT_FLAP,
  FRONT_FLAP_EDGE,
  INNER_BACK_WALL,
  INNER_LEFT_WALL,
  LABEL,
  LABEL_CODE,
  LABEL_TEXT,
  LEFT_FLAP,
  LEFT_FLAP_EDGE,
  LEFT_FLAP_SHADE,
  LEFT_WALL,
  RIGHT_FLAP,
  RIGHT_FLAP_EDGE,
  RIGHT_FLAP_SHADE,
  RIGHT_WALL,
  RIM,
  SHADOW,
  TAG_EDGE,
  TAG_FACE,
  TAG_STRING,
  TAG_TEXT,
  TAPE,
} from './illustration-box-outlines'
import { GroundShadow, Surface } from './illustration-light'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const BOX_FOOT = { x: 142, y: 198 }
const TAG_MIDDLE = { x: 142, y: 46 }

// Where each flap is folded, and how much that fold is tilted.
const FRONT_FOLD = { x: 120, y: 120.3 }
const RIGHT_FOLD = { x: 180, y: 116.8 }
const BACK_FOLD = { x: 160.7, y: 90.6 }
const LEFT_FOLD = { x: 100.4, y: 94.2 }
const LONG_FOLD_TILT = 15.8
const SHORT_FOLD_TILT = -36

function BoxPicture({ accent, accentInk, isDetailed }: SceneProps) {
  const design = useDesign()

  return (
    <>
      <Moving answer={fadingShadow}>
        <Drawing>
          <GroundShadow path={SHADOW} />
        </Drawing>
      </Moving>

      <Moving answer={hoppingBox} pivot={BOX_FOOT}>
        <Moving
          answer={swingingFlap}
          hinge={LONG_FOLD_TILT}
          pivot={BACK_FOLD}
          story={breathingLongFlap}
        >
          <Flap edge={BACK_FLAP_EDGE} face={BACK_FLAP} light={[0.1, -0.08]} />
        </Moving>

        <Moving
          answer={swingingFlap}
          hinge={SHORT_FOLD_TILT}
          pivot={LEFT_FOLD}
          story={breathingShortFlap}
        >
          <Flap edge={LEFT_FLAP_EDGE} face={LEFT_FLAP} light={[0.5, 0.12]} />
        </Moving>

        <Drawing>
          <Surface
            color={design.border}
            light={[-0.3, -0.5]}
            path={INNER_LEFT_WALL}
          />
          <Surface
            color={design.border}
            direction="down"
            light={[-0.12, -0.42]}
            path={INNER_BACK_WALL}
          />
          <Path
            d={RIM}
            fill="none"
            stroke={LIGHT}
            strokeOpacity={0.3}
            strokeWidth={1.2}
          />
        </Drawing>

        <Moving pivot={TAG_MIDDLE} story={driftingTag}>
          <Tag accent={accent} accentInk={accentInk} isDetailed={isDetailed} />
        </Moving>

        <Walls isDetailed={isDetailed} />

        <Moving
          answer={swingingFlap}
          hinge={SHORT_FOLD_TILT}
          pivot={RIGHT_FOLD}
          story={breathingShortFlap}
        >
          <Flap edge={RIGHT_FLAP_EDGE} face={RIGHT_FLAP} light={[0.16, 0]} />
        </Moving>

        <Moving
          answer={swingingFlap}
          hinge={LONG_FOLD_TILT}
          pivot={FRONT_FOLD}
          story={breathingLongFlap}
        >
          <Flap
            edge={FRONT_FLAP_EDGE}
            face={FRONT_FLAP}
            light={[0.62, 0.24]}
            tape={TAPE}
          />
        </Moving>
      </Moving>
    </>
  )
}

interface FlapProps {
  face: string
  edge: string
  light: readonly number[]
  tape?: string
}

function Flap({ face, edge, light, tape }: FlapProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.border} light={[-0.16, -0.3]} path={edge} />
      <Surface color={design.border} light={light} path={face} />

      {tape != null && (
        <>
          <Path d={tape} fill={design.switchTrack} fillOpacity={0.5} />
          <Surface light={[0.5, 0.1, 0.3]} path={tape} />
        </>
      )}
    </Drawing>
  )
}

interface TagProps {
  accent: string
  accentInk: string
  isDetailed: boolean
}

function Tag({ accent, accentInk, isDetailed }: TagProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Path
        {...FINE_LINE}
        d={TAG_STRING}
        stroke={design.ring}
        strokeWidth={1.6}
      />
      <Surface color={accent} light={[0.3, -0.25]} path={TAG_EDGE} />
      <Surface color={accent} light={[0.3, 0.05, -0.05]} path={TAG_FACE} />

      {isDetailed && (
        <Path
          {...FINE_LINE}
          d={TAG_TEXT}
          stroke={accentInk}
          strokeOpacity={0.45}
        />
      )}
    </Drawing>
  )
}

interface WallsProps {
  isDetailed: boolean
}

function Walls({ isDetailed }: WallsProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.border} light={[0.46, 0.1]} path={LEFT_WALL} />
      <Surface color={design.border} light={[-0.13, -0.26]} path={RIGHT_WALL} />
      <Surface direction="down" light={[-0.3, 0]} path={LEFT_FLAP_SHADE} />
      <Surface direction="down" light={[-0.32, 0]} path={RIGHT_FLAP_SHADE} />
      <Path d={CORNER} stroke={LIGHT} strokeOpacity={0.4} />

      {isDetailed && (
        <>
          <Surface color={design.accent} light={[0.6, 0.3]} path={LABEL} />
          <Path
            {...FINE_LINE}
            d={LABEL_TEXT}
            stroke={SHADE}
            strokeOpacity={0.28}
          />
          <Path d={LABEL_CODE} stroke={SHADE} strokeOpacity={0.42} />
        </>
      )}
    </Drawing>
  )
}

const FINE_LINE = {
  fill: 'none',
  strokeLinecap: 'round',
  strokeWidth: 2.2,
} as const

// A paper tag hangs over an open box and drifts down into it. Then the next
// one comes.
export const boxScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [driftingTag, breathingLongFlap, breathingShortFlap],
  answerMoves: [hoppingBox, swingingFlap, fadingShadow],
  Picture: BoxPicture,
}

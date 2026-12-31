import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import {
  DAY_ROWS,
  FREE_DAY,
  HOLES,
  MONTH,
  PAGE,
  PAGE_EDGE,
  RINGS,
  SHADOW,
  STAND,
  STAND_EDGE,
  STAND_GAP,
  STAND_LEG,
} from './illustration-calendar-outlines'
import { GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readShare,
  readSoftShare,
  readVisit,
} from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const RINGS_MIDDLE = { x: 133.9, y: 81.9 }
const RINGS_TILT = 15.8

const TURNS_OVER = { start: 1.8, end: 3.3 }
const FALLS_BEHIND = { start: 3.3, end: 3.8 }
const IS_BACK_IN_FRONT_AT = 4.5

// Seen from here a page over the rings looks shorter than one in front.
const HEIGHT_OVER_THE_RINGS = 0.6

const turningPage: Moves = {
  stretch(seconds) {
    if (seconds > IS_BACK_IN_FRONT_AT) {
      return 1
    }

    const height = Math.cos(readSoftShare(seconds, TURNS_OVER) * Math.PI)

    if (height > 0) {
      return height
    }

    const isBehind = readSoftShare(seconds, FALLS_BEHIND)

    return HEIGHT_OVER_THE_RINGS * height * (1 - isBehind)
  },
  // The page below looks the same, so nobody sees this one come back.
  fade(seconds) {
    const leaves = readShare(seconds, { start: 3.6, end: 3.8 })
    const returns = readShare(seconds, { start: 4.6, end: 4.65 })

    return 1 - leaves + returns
  },
}

const SHOWS_ITS_BACK = {
  leaves: { start: 2.5, end: 2.55 },
  returns: { start: 4.1, end: 4.2 },
}

// The back of a page is blank, and it is turned away from the light.
const hiddenPrint: Moves = {
  fade(seconds) {
    return 1 - readVisit(seconds, SHOWS_ITS_BACK)
  },
}

const shadedBack: Moves = {
  fade(seconds) {
    return readVisit(seconds, SHOWS_ITS_BACK)
  },
}

// A thumb runs along the pages: up twice, the second time less.
const leafingPage: Moves = {
  stretch(seconds) {
    const first = readVisit(seconds, {
      leaves: { start: 0, end: 0.22 },
      returns: { start: 0.26, end: 0.52 },
    })

    const second = readVisit(seconds, {
      leaves: { start: 0.54, end: 0.7 },
      returns: { start: 0.72, end: 0.95 },
    })

    return 1 - 0.5 * first - 0.22 * second
  },
}

function CalendarPicture({ accent, isDetailed }: SceneProps) {
  const design = useDesign()

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Surface
          color={design.border}
          direction="down"
          light={[-0.3, -0.5]}
          path={STAND_GAP}
        />
        <Surface color={design.border} light={[0.2, 0]} path={STAND_LEG} />
        <Surface
          color={design.border}
          light={[0.3, 0, -0.15]}
          path={STAND_EDGE}
        />
        <Surface color={design.border} light={[0.44, 0.02]} path={STAND} />
        <Paper />
        <Print accent={accent} />
      </Drawing>

      <Moving
        answer={leafingPage}
        hinge={RINGS_TILT}
        pivot={RINGS_MIDDLE}
        story={turningPage}
      >
        <Drawing>
          <Paper />
        </Drawing>

        <Moving story={hiddenPrint}>
          <Drawing>
            <Print accent={accent} />
          </Drawing>
        </Moving>

        <Moving story={shadedBack}>
          <Drawing>
            <Path d={PAGE} fill={SHADE} fillOpacity={0.14} />
          </Drawing>
        </Moving>
      </Moving>

      <Drawing>
        {isDetailed && (
          <Path
            {...ROUND_LINE}
            d={HOLES}
            stroke={SHADE}
            strokeOpacity={0.4}
            strokeWidth={4.6}
          />
        )}
        <Path
          {...ROUND_LINE}
          d={RINGS}
          stroke={design.ring}
          strokeWidth={2.6}
        />
        <Path
          {...ROUND_LINE}
          d={RINGS}
          stroke={LIGHT}
          strokeOpacity={0.55}
          strokeWidth={0.9}
        />
      </Drawing>
    </>
  )
}

function Paper() {
  const design = useDesign()

  return (
    <>
      <Surface color={design.accent} light={[-0.1, -0.2]} path={PAGE_EDGE} />
      <Surface color={design.accent} light={[0.8, 0.45]} path={PAGE} />
    </>
  )
}

interface PrintProps {
  accent: string
}

function Print({ accent }: PrintProps) {
  return (
    <>
      <Path
        {...ROUND_LINE}
        d={MONTH}
        stroke={SHADE}
        strokeOpacity={0.42}
        strokeWidth={5.6}
      />

      <Path
        d={DAY_ROWS}
        stroke={SHADE}
        strokeDasharray="8.6 6.15"
        strokeOpacity={0.14}
        strokeWidth={8}
      />

      <Surface color={accent} light={[0.3, 0.05, -0.05]} path={FREE_DAY} />
    </>
  )
}

const ROUND_LINE = { fill: 'none', strokeLinecap: 'round' } as const

// A page of a desk calendar turns over its rings. The free day is still free.
export const calendarScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [turningPage, hiddenPrint, shadedBack],
  answerMoves: [leafingPage],
  Picture: CalendarPicture,
}

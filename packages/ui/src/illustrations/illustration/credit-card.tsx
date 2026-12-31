import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
import {
  CARD,
  CARD_EDGE,
  CARD_MARK_LEFT,
  CARD_MARK_RIGHT,
  CARD_SHINE,
  CHECK,
  CHIP,
  CHIP_LINES,
  CROSS,
  IN_FRONT_OF_THE_SLOT,
  KEYS,
  PROGRESS,
  READER_BEVEL,
  READER_BODY,
  READER_CORE,
  READER_FOOT,
  READER_SHOULDER,
  READER_TOP,
  SCREEN,
  SHADOW,
  SLOT,
} from './illustration-credit-card-outlines'
import { GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readShare,
  readSoftShare,
  readSwing,
  readVisit,
} from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const LINE_START = { x: 90.8, y: 139.8 }
const LINE_TILT = 105.8

const CARD_IS_IN = {
  leaves: { start: 1.6, end: 2.6 },
  returns: { start: 5.5, end: 6.5 },
}

const slidingCard: Moves = {
  moveY(seconds) {
    const depth = 25 * readVisit(seconds, CARD_IS_IN)
    const settling = { start: 6.5, end: 7.3, size: -1.5, swings: 1 }

    return depth + readSwing(seconds, settling)
  },
}

const growingLine: Moves = {
  stretch(seconds) {
    const firstPart = readSoftShare(seconds, { start: 2.7, end: 3.7 })
    const lastPart = readSoftShare(seconds, { start: 4, end: 4.9 })

    // It is already see-through when it goes back to nothing.
    const isCleared = readShare(seconds, { start: 7, end: 7.1 })
    const length = (0.62 * firstPart + 0.379 * lastPart) * (1 - isCleared)

    return 0.001 + length
  },
  fade(seconds) {
    const appears = readShare(seconds, { start: 2.6, end: 2.7 })
    const disappears = readSoftShare(seconds, { start: 6.2, end: 6.9 })

    return appears - disappears
  },
}

// The card is pushed down once more and comes up again.
const acceptedCard: Moves = {
  moveY(seconds) {
    const dip = readVisit(seconds, {
      leaves: { start: 0, end: 0.22 },
      returns: { start: 0.5, end: 0.8 },
    })

    const settling = { start: 0.8, end: 1.2, size: -2, swings: 1 }

    return 9 * dip + readSwing(seconds, settling)
  },
}

function shakeHead(seconds: number) {
  return readSwing(seconds, { start: 0.12, end: 1.1, size: 6, swings: 3 })
}

const SLOPE_OF_THE_SLOT = 0.284

// The reader pushes the card up a little and it shakes along the slot.
const refusedCard: Moves = {
  moveX: shakeHead,
  moveY(seconds) {
    const popsUp = readVisit(seconds, {
      leaves: { start: 0, end: 0.14 },
      returns: { start: 0.8, end: 1.2 },
    })

    return shakeHead(seconds) * SLOPE_OF_THE_SLOT - 5 * popsUp
  },
}

const VERDICT_IS_SHOWN = {
  leaves: { start: 0.2, end: 0.32 },
  returns: { start: 1, end: 1.2 },
}

const hidingTrack: Moves = {
  fade(seconds) {
    return 1 - readVisit(seconds, VERDICT_IS_SHOWN)
  },
}

const showingVerdict: Moves = {
  fade(seconds) {
    return readVisit(seconds, VERDICT_IS_SHOWN)
  },
}

function CreditCardPicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  let answeringCard = acceptedCard
  let verdict = CHECK

  if (isRefused) {
    answeringCard = refusedCard
    verdict = CROSS
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Reader isDetailed={isDetailed} />
      </Drawing>

      <Moving answer={answeringCard} story={slidingCard}>
        <Card accent={accent} accentInk={accentInk} isDetailed={isDetailed} />
      </Moving>

      <Drawing clip={IN_FRONT_OF_THE_SLOT}>
        <Reader isDetailed={isDetailed} />
      </Drawing>

      <Moving answer={hidingTrack}>
        <Drawing>
          <Path {...SCREEN_LINE} d={PROGRESS} strokeOpacity={0.24} />
        </Drawing>

        <Moving hinge={LINE_TILT} pivot={LINE_START} story={growingLine}>
          <Drawing>
            <Path {...SCREEN_LINE} d={PROGRESS} />
          </Drawing>
        </Moving>
      </Moving>

      <Moving answer={showingVerdict}>
        <Drawing>
          <Path {...SCREEN_LINE} d={verdict} strokeWidth={3} />
        </Drawing>
      </Moving>
    </>
  )
}

interface CardProps {
  accent: string
  accentInk: string
  isDetailed: boolean
}

function Card({ accent, accentInk, isDetailed }: CardProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={accent} light={[0.35, 0.2, -0.2]} path={CARD_EDGE} />
      <Surface color={accent} light={[0.32, 0.08, 0]} path={CARD} />
      <Path d={CARD_SHINE} fill={LIGHT} fillOpacity={0.06} />
      <Surface color={design.ring} light={[0.7, 0.15]} path={CHIP} />

      {isDetailed && (
        <>
          <Path
            d={CHIP_LINES}
            fill="none"
            stroke={SHADE}
            strokeOpacity={0.28}
            strokeWidth={0.8}
          />
          <Path d={CARD_MARK_LEFT} fill={accentInk} fillOpacity={0.35} />
          <Path d={CARD_MARK_RIGHT} fill={accentInk} fillOpacity={0.5} />
        </>
      )}
    </Drawing>
  )
}

interface ReaderProps {
  isDetailed: boolean
}

function Reader({ isDetailed }: ReaderProps) {
  const design = useDesign()

  return (
    <>
      <Surface color={design.border} path={READER_CORE} />
      <Surface color={design.border} light={[-0.5, -0.6]} path={READER_FOOT} />
      <Surface
        color={design.border}
        direction="across"
        light={[0.02, 0.36, 0.41, 0.46, 0.4, 0.29, 0.04, -0.12, -0.22]}
        path={READER_BODY}
      />
      <Surface direction="down" light={[0, 0, -0.1]} path={READER_BODY} />
      <Surface
        color={design.border}
        light={[0.7, 0.1]}
        path={READER_SHOULDER}
      />
      <Surface
        color={design.border}
        direction="across"
        light={[0.32, 0.66, 0.71, 0.76, 0.7, 0.59, 0.34, 0.18, 0.08]}
        path={READER_BEVEL}
      />
      <Surface color={design.border} light={[0.62, 0.12]} path={READER_TOP} />
      <Path
        d={SLOT}
        fill={SHADE}
        fillOpacity={0.62}
        stroke={LIGHT}
        strokeOpacity={0.25}
        strokeWidth={0.8}
      />
      <Surface
        color={design.viewerControl}
        light={[0.16, 0.05, 0, 0]}
        path={SCREEN}
      />
      <Path
        d={SCREEN}
        fill="none"
        stroke={LIGHT}
        strokeOpacity={0.3}
        strokeWidth={0.8}
      />

      {isDetailed && (
        <Surface color={design.switchTrack} light={[0.3, 0.05]} path={KEYS} />
      )}
    </>
  )
}

const SCREEN_LINE = {
  fill: 'none',
  stroke: LIGHT,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  strokeWidth: 3.6,
} as const

// A card goes into its reader, the reader thinks, and the card comes back out.
export const creditCardScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [slidingCard, growingLine],
  answerMoves: [acceptedCard, refusedCard, hidingTrack, showingVerdict],
  Picture: CreditCardPicture,
}

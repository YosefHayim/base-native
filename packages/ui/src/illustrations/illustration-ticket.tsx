import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { SHADE } from '../design/light-and-shade'
import { GroundShadow, Surface } from './illustration-light'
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
import {
  BACK_TEAR_LINE,
  BACK_TICKET,
  BACK_TICKET_EDGE,
  FRAME,
  LINES,
  SHADOW,
  STUB,
  STUB_BARS,
  STUB_EDGE,
  TICKET,
  TICKET_EDGE,
  TITLE,
} from './illustration-ticket-outlines'

const TICKET_FOOT = { x: 115, y: 182 }
const STUB_MIDDLE = { x: 183.6, y: 166.8 }

// From where the torn stub rests to where it belongs.
const WAY_BACK = { x: -4.7, y: -2.6, turn: -11 }

const STUB_IS_JOINED = {
  leaves: { start: 1.4, end: 2.6 },
  returns: { start: 4, end: 4.3 },
}

const STUB_FLIES_OFF = {
  leaves: { start: 4, end: 4.45 },
  returns: { start: 4.7, end: 6 },
}

// The stub goes back to its ticket, fits, and is torn off again.
const tornStub: Moves = {
  moveX(seconds) {
    const joined = WAY_BACK.x * readVisit(seconds, STUB_IS_JOINED)

    return joined + 17 * readVisit(seconds, STUB_FLIES_OFF)
  },
  moveY(seconds) {
    const joined = WAY_BACK.y * readVisit(seconds, STUB_IS_JOINED)

    return joined - 9 * readVisit(seconds, STUB_FLIES_OFF)
  },
  turn(seconds) {
    const joined = WAY_BACK.turn * readVisit(seconds, STUB_IS_JOINED)
    const settling = { start: 5.6, end: 7, size: 4, swings: 1.5 }
    const flying = 14 * readVisit(seconds, STUB_FLIES_OFF)

    return joined + flying + readSwing(seconds, settling)
  },
}

// The other two feel the tear.
const pulledTicket: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 4, end: 5.4, size: -3, swings: 2 })
  },
}

const flippedStub: Moves = {
  moveY(seconds) {
    const bounce = readJump(seconds, { start: 0.62, end: 0.82, height: 4 })

    return bounce + readJump(seconds, { start: 0, end: 0.62, height: 26 })
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 30, swings: 1.5 })
  },
}

const noddingTicket: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0.1, end: 1.2, size: 4, swings: 2 })
  },
}

const SLOPE_OF_THE_TICKET = 0.284

function shakeHead(seconds: number) {
  return readSwing(seconds, { start: 0, end: 1.1, size: 9, swings: 3 })
}

const refusedStub: Moves = {
  moveX: shakeHead,
  moveY(seconds) {
    return SLOPE_OF_THE_TICKET * shakeHead(seconds)
  },
}

function TicketPicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  let answeringStub = flippedStub

  if (isRefused) {
    answeringStub = refusedStub
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving pivot={TICKET_FOOT} story={pulledTicket}>
        <BackTicket />
      </Moving>

      <Moving answer={noddingTicket} pivot={TICKET_FOOT} story={pulledTicket}>
        <Ticket isDetailed={isDetailed} />
      </Moving>

      <Moving answer={answeringStub} pivot={STUB_MIDDLE} story={tornStub}>
        <Drawing>
          <Surface color={accent} light={[0.45, 0.3, 0.16]} path={STUB_EDGE} />
          <Surface color={accent} light={[0.34, 0.1, 0]} path={STUB} />
          <Path
            d={STUB_BARS}
            stroke={accentInk}
            strokeOpacity={0.62}
            strokeWidth={1.7}
          />
        </Drawing>
      </Moving>
    </>
  )
}

function BackTicket() {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.border}
        light={[0.2, -0.1, -0.3]}
        path={BACK_TICKET_EDGE}
      />
      <Surface
        color={design.border}
        light={[0.34, 0.02, -0.12]}
        path={BACK_TICKET}
      />
      <Path
        d={BACK_TEAR_LINE}
        stroke={SHADE}
        strokeDasharray="2.4 3"
        strokeOpacity={0.2}
        strokeWidth={1.2}
      />
    </Drawing>
  )
}

interface TicketProps {
  isDetailed: boolean
}

function Ticket({ isDetailed }: TicketProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.border}
        light={[0.3, 0, -0.3]}
        path={TICKET_EDGE}
      />
      <Surface color={design.border} light={[0.82, 0.55, 0.26]} path={TICKET} />

      {isDetailed && (
        <Path
          d={FRAME}
          fill="none"
          stroke={SHADE}
          strokeOpacity={0.14}
          strokeWidth={1.1}
        />
      )}

      <Path
        d={TITLE}
        stroke={SHADE}
        strokeLinecap="round"
        strokeOpacity={0.42}
        strokeWidth={6}
      />
      <Path
        d={LINES}
        stroke={SHADE}
        strokeLinecap="round"
        strokeOpacity={0.18}
        strokeWidth={4}
      />
    </Drawing>
  )
}

// Two tickets, one of them used: its stub finds its way back, and is torn off
// again.
export const ticketScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: [tornStub, pulledTicket],
  answerMoves: [flippedStub, noddingTicket, refusedStub],
  Picture: TicketPicture,
}

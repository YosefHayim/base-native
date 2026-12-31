import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { SHADE } from '../design/light-and-shade'
import { GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readJump,
  readShare,
  readSoftShare,
  readSwing,
  readVisit,
} from './illustration-motion'
import {
  BEVEL,
  BODY,
  BUTTON,
  CURL,
  PAPER,
  PAPER_SHADE,
  ROWS,
  RULE,
  SHADOW,
  SHOULDER,
  SHOULDER_FRONT,
  SLOT,
  SLOT_FRONT,
  TOP,
  TOP_FRONT,
  TOTAL,
  TOTAL_LINES,
} from './illustration-receipt-outlines'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const PRINTER_FOOT = { x: 140, y: 172 }
const SLOT_MIDDLE = { x: 136, y: 131 }
const SLOT_TILT = 15.8
const SLOPE_OF_THE_SLOT = 0.284

const IS_TORN_OFF = { start: 1.5, end: 2.2 }
const NEXT_RECEIPT_AT = 2.4
const DEPTH_INSIDE = 40

function readPrintedShare(seconds: number) {
  const firstRows = readSoftShare(seconds, { start: 3.1, end: 3.6 })
  const nextRows = readSoftShare(seconds, { start: 3.9, end: 4.4 })
  const total = readSoftShare(seconds, { start: 4.9, end: 5.6 })

  return 0.3 * firstRows + 0.3 * nextRows + 0.4 * total
}

// The receipt is torn off, and the next one is printed row by row. The total
// comes last.
const printedPaper: Moves = {
  moveX(seconds) {
    if (seconds > NEXT_RECEIPT_AT) {
      return 0
    }

    return 14 * readSoftShare(seconds, IS_TORN_OFF)
  },
  moveY(seconds) {
    if (seconds > NEXT_RECEIPT_AT) {
      return DEPTH_INSIDE * (1 - readPrintedShare(seconds))
    }

    return -20 * readSoftShare(seconds, IS_TORN_OFF)
  },
  turn(seconds) {
    if (seconds > NEXT_RECEIPT_AT) {
      return 0
    }

    return 12 * readSoftShare(seconds, IS_TORN_OFF)
  },
  fade(seconds) {
    const leaves = readShare(seconds, { start: 1.7, end: 2.2 })
    const returns = readShare(seconds, { start: 2.6, end: 2.9 })

    return 1 - leaves + returns
  },
}

// The button dims for as long as the printer works.
const pressedButton: Moves = {
  fade(seconds) {
    const isPrinting = readVisit(seconds, {
      leaves: { start: 3, end: 3.1 },
      returns: { start: 5.5, end: 5.7 },
    })

    return 1 - 0.5 * isPrinting
  },
}

// It goes back in and is printed once more, quickly.
const reprintedPaper: Moves = {
  moveY(seconds) {
    const goesIn = readSoftShare(seconds, { start: 0, end: 0.2 })
    const firstRows = readSoftShare(seconds, { start: 0.3, end: 0.55 })
    const lastRows = readSoftShare(seconds, { start: 0.7, end: 1 })

    return 24 * goesIn - 12 * firstRows - 12 * lastRows
  },
}

const buzzingPrinter: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 1.2, swings: 7 })
  },
}

function shakeAlongTheSlot(seconds: number) {
  return readSwing(seconds, { start: 0.1, end: 1.1, size: 6, swings: 3 })
}

// A paper jam: it folds up a little and only shakes.
const jammedPaper: Moves = {
  moveX: shakeAlongTheSlot,
  moveY(seconds) {
    return SLOPE_OF_THE_SLOT * shakeAlongTheSlot(seconds)
  },
  stretch(seconds) {
    return 1 + readJump(seconds, { start: 0, end: 1.1, height: 0.12 })
  },
}

const SIDE_LIGHT = [0.02, 0.36, 0.42, 0.46, 0.4, 0.26, 0.04, -0.14, -0.22]
const BEVEL_LIGHT = [0.32, 0.66, 0.74, 0.7, 0.5, 0.2, 0.05]

function ReceiptPicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  let answeringPaper = reprintedPaper

  if (isRefused) {
    answeringPaper = jammedPaper
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={buzzingPrinter} pivot={PRINTER_FOOT}>
        <PrinterTop />

        <Moving
          answer={answeringPaper}
          hinge={SLOT_TILT}
          pivot={SLOT_MIDDLE}
          story={printedPaper}
        >
          <Receipt
            accent={accent}
            accentInk={accentInk}
            isDetailed={isDetailed}
          />
        </Moving>

        <PrinterFront />

        <Moving story={pressedButton}>
          <Button />
        </Moving>
      </Moving>
    </>
  )
}

function PrinterTop() {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.border} light={[0.7, 0.15]} path={SHOULDER} />
      <Surface color={design.border} light={[0.6, 0.14]} path={TOP} />
      <Path d={SLOT} fill={SHADE} fillOpacity={0.6} />
    </Drawing>
  )
}

function PrinterFront() {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.border} light={[0.7, 0.3]} path={SHOULDER_FRONT} />
      <Surface color={design.border} light={[0.6, 0.3]} path={TOP_FRONT} />
      <Path
        d={SLOT_FRONT}
        stroke={SHADE}
        strokeLinecap="round"
        strokeOpacity={0.6}
        strokeWidth={1.8}
      />
      <Surface
        color={design.border}
        direction="across"
        light={SIDE_LIGHT}
        path={BODY}
      />
      <Surface
        color={design.border}
        direction="across"
        light={BEVEL_LIGHT}
        path={BEVEL}
      />
    </Drawing>
  )
}

function Button() {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.switchTrack} light={[0.4, 0]} path={BUTTON} />
    </Drawing>
  )
}

interface ReceiptProps {
  accent: string
  accentInk: string
  isDetailed: boolean
}

function Receipt({ accent, accentInk, isDetailed }: ReceiptProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface color={design.border} light={[0.62, 0.42, 0.2]} path={PAPER} />
      <Surface direction="down" light={[-0.2, -0.02]} path={PAPER_SHADE} />
      <Path
        {...PRINTED_LINE}
        d={ROWS}
        stroke={SHADE}
        strokeOpacity={0.24}
        strokeWidth={3.4}
      />
      <Surface color={accent} light={[0.3, 0.05]} path={TOTAL} />

      {isDetailed && (
        <>
          <Path
            d={RULE}
            stroke={SHADE}
            strokeDasharray="2.5 3"
            strokeOpacity={0.3}
            strokeWidth={1.4}
          />
          <Path
            {...PRINTED_LINE}
            d={TOTAL_LINES}
            stroke={accentInk}
            strokeOpacity={0.75}
            strokeWidth={3.2}
          />
        </>
      )}

      <Surface
        color={design.border}
        direction="down"
        light={[0.5, 0.2, -0.08, -0.2]}
        path={CURL}
      />
    </Drawing>
  )
}

const PRINTED_LINE = { fill: 'none', strokeLinecap: 'round' } as const

// A till prints a receipt, someone tears it off, and the next one comes out.
export const receiptScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: [printedPaper, pressedButton],
  answerMoves: [reprintedPaper, buzzingPrinter, jammedPaper],
  Picture: ReceiptPicture,
}

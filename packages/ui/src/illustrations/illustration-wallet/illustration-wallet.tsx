import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT, SHADE } from '../design/light-and-shade'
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
  BACK,
  BACK_EDGE,
  BUTTON,
  FRONT,
  FRONT_EDGE,
  FRONT_SHINE,
  INSIDE,
  NOTE,
  NOTE_EDGE,
  NOTE_FRAME,
  NOTE_MARK,
  SHADOW,
  STITCHES,
  STRAP,
  STRAP_SHADE,
  STRAP_SIDE,
} from './illustration-wallet-outlines'

const WALLET_FOOT = { x: 136, y: 180 }
const NOTE_IN_THE_POCKET = { x: 136, y: 118 }

const NOTE_IS_UP = {
  leaves: { start: 1.3, end: 2.2 },
  returns: { start: 4.2, end: 4.7 },
}

const NOTE_IS_HIDING = {
  leaves: { start: 4.2, end: 4.7 },
  returns: { start: 5.8, end: 6.9 },
}

// It comes up, looks to both sides, ducks, and dares to come back.
const lookingNote: Moves = {
  moveY(seconds) {
    const up = 15 * readVisit(seconds, NOTE_IS_UP)
    const down = 23 * readVisit(seconds, NOTE_IS_HIDING)

    return down - up
  },
  turn(seconds) {
    return readSwing(seconds, { start: 2.1, end: 4.4, size: 5, swings: 1.5 })
  },
}

// The leather gives a little when the note drops in.
const givingWallet: Moves = {
  stretch(seconds) {
    const landing = { start: 4.6, end: 5.6, size: -0.02, swings: 1.5 }

    return 1 + readSwing(seconds, landing)
  },
}

const HOP = { start: 0.08, end: 0.5 }

const hoppingWallet: Moves = {
  moveY(seconds) {
    return readJump(seconds, { ...HOP, height: 13 })
  },
  stretch(seconds) {
    const landing = { start: HOP.end, end: 1.05, size: -0.045, swings: 1.5 }

    return 1 + readSwing(seconds, landing)
  },
}

const fadingShadow: Moves = {
  fade(seconds) {
    return 1 + readJump(seconds, { ...HOP, height: 0.45 })
  },
}

const jumpingNote: Moves = {
  moveY(seconds) {
    return readJump(seconds, { start: 0.2, end: 0.85, height: 24 })
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0.2, end: 1.1, size: -7, swings: 1.5 })
  },
}

// The note ducks at once and the wallet shakes its head.
const duckingNote: Moves = {
  moveY(seconds) {
    const isHiding = readVisit(seconds, {
      leaves: { start: 0, end: 0.18 },
      returns: { start: 0.85, end: 1.15 },
    })

    return 27 * isHiding
  },
}

const shakenWallet: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0.1, end: 1.2, size: 5, swings: 3 })
  },
}

const STANDS_STILL: Moves = {}

function pickAnswer(isRefused: boolean) {
  if (isRefused) {
    return { wallet: shakenWallet, note: duckingNote, shadow: STANDS_STILL }
  }

  return { wallet: hoppingWallet, note: jumpingNote, shadow: fadingShadow }
}

function WalletPicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  const answer = pickAnswer(isRefused)

  return (
    <>
      <Moving answer={answer.shadow}>
        <Drawing>
          <GroundShadow path={SHADOW} />
        </Drawing>
      </Moving>

      <Moving answer={answer.wallet} pivot={WALLET_FOOT} story={givingWallet}>
        <BackPanel />

        <Moving
          answer={answer.note}
          pivot={NOTE_IN_THE_POCKET}
          story={lookingNote}
        >
          <Note accent={accent} accentInk={accentInk} isDetailed={isDetailed} />
        </Moving>

        <FrontPanel isDetailed={isDetailed} />
        <Strap />
      </Moving>
    </>
  )
}

function BackPanel() {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.border}
        light={[0.5, 0.2, -0.25]}
        path={BACK_EDGE}
      />
      <Surface color={design.border} light={[0.3, -0.12]} path={BACK} />
      <Surface
        color={design.border}
        light={[-0.3, -0.42, -0.5]}
        path={INSIDE}
      />
    </Drawing>
  )
}

interface NoteProps {
  accent: string
  accentInk: string
  isDetailed: boolean
}

function Note({ accent, accentInk, isDetailed }: NoteProps) {
  return (
    <Drawing>
      <Surface color={accent} light={[0.45, 0.2]} path={NOTE_EDGE} />
      <Surface color={accent} light={[0.3, 0.08, 0]} path={NOTE} />

      {isDetailed && (
        <Path
          d={NOTE_FRAME}
          fill="none"
          stroke={accentInk}
          strokeOpacity={0.4}
        />
      )}

      <Path d={NOTE_MARK} fill={accentInk} fillOpacity={0.35} />
    </Drawing>
  )
}

interface FrontPanelProps {
  isDetailed: boolean
}

function FrontPanel({ isDetailed }: FrontPanelProps) {
  const design = useDesign()

  return (
    <Drawing>
      <Surface
        color={design.border}
        light={[0.7, 0.2, -0.28]}
        path={FRONT_EDGE}
      />
      <Surface color={design.border} light={[0.62, 0.32, 0.04]} path={FRONT} />

      {isDetailed && (
        <Path
          d={STITCHES}
          fill="none"
          stroke={SHADE}
          strokeDasharray="4 3.2"
          strokeLinecap="round"
          strokeOpacity={0.26}
          strokeWidth={1.1}
        />
      )}

      <Path
        d={FRONT_SHINE}
        stroke={LIGHT}
        strokeLinecap="round"
        strokeOpacity={0.6}
        strokeWidth={1.2}
      />
    </Drawing>
  )
}

function Strap() {
  const design = useDesign()

  return (
    <Drawing>
      <Path d={STRAP_SHADE} fill={SHADE} fillOpacity={0.12} />
      <Surface color={design.border} light={[-0.16, -0.32]} path={STRAP_SIDE} />
      <Surface color={design.border} light={[0.75, 0.4, 0.14]} path={STRAP} />
      <Path d={STRAP} fill="none" stroke={LIGHT} strokeOpacity={0.45} />
      <Surface
        color={design.switchTrack}
        light={[0.6, 0.1, -0.15]}
        path={BUTTON}
      />
    </Drawing>
  )
}

// The last note in a wallet. It looks around, hides, and comes back.
export const walletScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: [lookingNote, givingWallet],
  answerMoves: [
    STANDS_STILL,
    hoppingWallet,
    fadingShadow,
    jumpingNote,
    duckingNote,
    shakenWallet,
  ],
  Picture: WalletPicture,
}

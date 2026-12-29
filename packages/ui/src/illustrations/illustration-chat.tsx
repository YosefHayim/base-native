import { useDesign } from '../design/design-provider'
import {
  FIRST_DOT,
  LAST_DOT,
  MIDDLE_DOT,
  TAIL_EDGE,
  THEIR_BUBBLE,
  THEIR_BUBBLE_EDGE,
  THEIR_SHADOW,
  YOUR_BUBBLE,
  YOUR_BUBBLE_EDGE,
  YOUR_SHADOW,
} from './illustration-chat-outlines'
import { GroundShadow, Surface } from './illustration-light'
import { type Moves, readJump, readSwing } from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const TAIL_TIP = { x: 168.6, y: 198 }

// Three waves, a pause, and one more: someone starts to type and stops.
const WAVES_START_AT = [1.2, 2.1, 3, 5.2]

function readHop(seconds: number, delay: number) {
  const hops = WAVES_START_AT.map(function readWave(startsAt) {
    const start = startsAt + delay

    return readJump(seconds, { start, end: start + 0.46, height: 8 })
  })

  return Math.min(...hops)
}

const hoppingFirstDot: Moves = {
  moveY(seconds) {
    return readHop(seconds, 0)
  },
}

const hoppingMiddleDot: Moves = {
  moveY(seconds) {
    return readHop(seconds, 0.15)
  },
}

const hoppingLastDot: Moves = {
  moveY(seconds) {
    return readHop(seconds, 0.3)
  },
}

const listeningBubble: Moves = {
  moveY(seconds) {
    return -1.8 * Math.sin((seconds / 8) * 2 * Math.PI)
  },
}

// It swells up from its tail, the way a word wants to come out.
const swellingBubble: Moves = {
  stretch(seconds) {
    return 1 + readSwing(seconds, { start: 0, end: 1.2, size: -0.3, swings: 2 })
  },
}

const surprisedBubble: Moves = {
  moveX(seconds) {
    return readSwing(seconds, { start: 0.18, end: 1.2, size: -9, swings: 1.5 })
  },
  moveY(seconds) {
    return readSwing(seconds, { start: 0.18, end: 1.2, size: -6, swings: 1.5 })
  },
}

function ChatPicture({ accent, accentInk }: SceneProps) {
  const design = useDesign()

  return (
    <>
      <Drawing>
        <GroundShadow path={THEIR_SHADOW} strength={0.12} />
        <GroundShadow path={YOUR_SHADOW} strength={0.16} />
      </Drawing>

      <Moving answer={surprisedBubble} story={listeningBubble}>
        <Drawing>
          <Surface
            color={design.border}
            light={[0.4, 0.1, -0.2, -0.3]}
            path={THEIR_BUBBLE_EDGE}
          />
          <Surface
            color={design.border}
            light={[0.7, 0.4, 0.12]}
            path={THEIR_BUBBLE}
          />
        </Drawing>
      </Moving>

      <Moving answer={swellingBubble} pivot={TAIL_TIP}>
        <Drawing>
          <Surface color={accent} light={[-0.1, -0.3]} path={TAIL_EDGE} />
          <Surface
            color={accent}
            light={[0.42, 0.2, -0.25]}
            path={YOUR_BUBBLE_EDGE}
          />
          <Surface color={accent} light={[0.32, 0.1, 0]} path={YOUR_BUBBLE} />
        </Drawing>

        <Dot color={accentInk} path={FIRST_DOT} story={hoppingFirstDot} />
        <Dot color={accentInk} path={MIDDLE_DOT} story={hoppingMiddleDot} />
        <Dot color={accentInk} path={LAST_DOT} story={hoppingLastDot} />
      </Moving>
    </>
  )
}

interface DotProps {
  color: string
  path: string
  story: Moves
}

function Dot({ color, path, story }: DotProps) {
  return (
    <Moving story={story}>
      <Drawing>
        <Surface color={color} light={[0, -0.12]} path={path} />
      </Drawing>
    </Moving>
  )
}

// Your bubble is about to say something. The other one is still empty.
export const chatScene: IllustrationScene = {
  roundSeconds: 8,
  storyMoves: [
    hoppingFirstDot,
    hoppingMiddleDot,
    hoppingLastDot,
    listeningBubble,
  ],
  answerMoves: [swellingBubble, surprisedBubble],
  Picture: ChatPicture,
}

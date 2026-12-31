import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { SHADE } from '../design/light-and-shade'
import {
  BLOCK_SIDE,
  COVER,
  COVER_SIDE,
  LEAVES,
  LEFT_BLOCK,
  LEFT_PAGE,
  LEFT_ROWS,
  PAGE_FALLS,
  PAGE_RISES,
  RIBBON,
  RIBBON_END,
  RIGHT_BLOCK,
  RIGHT_PAGE,
  RIGHT_ROWS,
  SHADOW,
} from './illustration-book-outlines'
import { GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readJump,
  readShare,
  readSwing,
} from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const BOOK_FOOT = { x: 141, y: 160 }
const RIBBON_FOLD = { x: 129, y: 138.7 }
const RIBBON_TILT = -13

const FIRST_PAGE_TURNS_AT = 2
const SECOND_PAGE_TURNS_AT = 5
const ONE_POSE_LASTS = 0.1
const BLEND = 0.05
const LAST_POSE = PAGE_RISES.length + PAGE_FALLS.length - 1

// The last pose lies on the left page and gives way to its text.
function pickLeavingSeconds(pose: number) {
  if (pose == LAST_POSE) {
    return 0.6
  }

  return BLEND
}

// A page bends while it turns, so it is drawn in twelve poses. Each one stays
// until the next one covers it.
function showPose(pose: number): Moves {
  const leavingSeconds = pickLeavingSeconds(pose)

  function readTurn(seconds: number, turnsAt: number) {
    const start = turnsAt + pose * ONE_POSE_LASTS
    const isCoveredAt = start + ONE_POSE_LASTS + BLEND

    const appears = readShare(seconds, { start, end: start + BLEND })

    const leaves = readShare(seconds, {
      start: isCoveredAt,
      end: isCoveredAt + leavingSeconds,
    })

    return appears - leaves
  }

  return {
    fade(seconds) {
      const firstPage = readTurn(seconds, FIRST_PAGE_TURNS_AT)
      const secondPage = readTurn(seconds, SECOND_PAGE_TURNS_AT)

      return firstPage + secondPage
    },
  }
}

// A page loses the light while it rises, and finds it again on the other side.
const risingPoses = PAGE_RISES.map(function planPose(outline, place) {
  return {
    outline,
    light: [0.25 - 0.07 * place, 0.5 - 0.02 * place],
    moves: showPose(place),
  }
})

const fallingPoses = PAGE_FALLS.map(function planPose(outline, place) {
  return {
    outline,
    light: [0.48 + 0.05 * place, -0.1 + 0.06 * place],
    moves: showPose(PAGE_RISES.length + place),
  }
})

const pagePoses = [...risingPoses, ...fallingPoses]

const hoppingBook: Moves = {
  moveY(seconds) {
    const hop = readJump(seconds, { start: 0, end: 0.42, height: 13 })
    const bounce = readJump(seconds, { start: 0.42, end: 0.62, height: 3 })

    return hop + bounce
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1, size: -2.4, swings: 1.5 })
  },
}

const flyingRibbon: Moves = {
  stretch(seconds) {
    const push = { start: 0.05, end: 1.15, size: -0.45, swings: 2.5 }

    return 1 + readSwing(seconds, push)
  },
}

const refusedBook: Moves = {
  moveX(seconds) {
    return readSwing(seconds, { start: 0, end: 1.1, size: 7, swings: 3 })
  },
}

function BookPicture({ accent, isDetailed, isRefused }: SceneProps) {
  const design = useDesign()
  let answeringBook = hoppingBook

  if (isRefused) {
    answeringBook = refusedBook
  }

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
      </Drawing>

      <Moving answer={answeringBook} pivot={BOOK_FOOT}>
        <Drawing>
          <Surface
            color={accent}
            direction="across"
            light={[0.35, 0.2, 0]}
            path={COVER_SIDE}
          />
          <Surface color={accent} light={[0.3, 0.08, 0]} path={COVER} />
          <Pages isDetailed={isDetailed} />
          <Surface
            color={accent}
            direction="down"
            light={[0.1, 0.25]}
            path={RIBBON}
          />
        </Drawing>

        <Moving answer={flyingRibbon} hinge={RIBBON_TILT} pivot={RIBBON_FOLD}>
          <Drawing>
            <Surface
              color={accent}
              direction="down"
              light={[0.25, 0.35, 0]}
              path={RIBBON_END}
            />
          </Drawing>
        </Moving>

        {pagePoses.map(function insertPose({ outline, light, moves }) {
          return (
            <Moving key={outline} story={moves}>
              <Drawing>
                <Surface color={design.border} light={light} path={outline} />
              </Drawing>
            </Moving>
          )
        })}
      </Moving>
    </>
  )
}

interface PagesProps {
  isDetailed: boolean
}

function Pages({ isDetailed }: PagesProps) {
  const design = useDesign()

  return (
    <>
      <Surface color={design.border} light={[0.1, -0.15]} path={LEFT_BLOCK} />
      <Surface color={design.border} light={[0.05, -0.2]} path={RIGHT_BLOCK} />
      <Surface color={design.border} light={[-0.2, -0.32]} path={BLOCK_SIDE} />

      {isDetailed && (
        <Path
          d={LEAVES}
          fill="none"
          stroke={SHADE}
          strokeOpacity={0.16}
          strokeWidth={0.8}
        />
      )}

      <Surface
        color={design.border}
        direction="across"
        light={[0.75, 0.7, 0.35, -0.06]}
        path={LEFT_PAGE}
      />
      <Surface
        color={design.border}
        direction="across"
        light={[0.1, 0.6, 0.5, 0.3]}
        path={RIGHT_PAGE}
      />
      <Path {...TEXT_ROWS} d={LEFT_ROWS} />
      <Path {...TEXT_ROWS} d={RIGHT_ROWS} />
    </>
  )
}

const TEXT_ROWS = {
  fill: 'none',
  stroke: SHADE,
  strokeLinecap: 'round',
  strokeOpacity: 0.14,
  strokeWidth: 2.6,
} as const

// An open book turns two of its pages.
export const bookScene: IllustrationScene = {
  roundSeconds: 8.5,
  storyMoves: pagePoses.map(function readMoves({ moves }) {
    return moves
  }),
  answerMoves: [hoppingBook, flyingRibbon, refusedBook],
  Picture: BookPicture,
}

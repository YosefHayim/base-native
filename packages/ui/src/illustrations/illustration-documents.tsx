import { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { SHADE } from '../design/light-and-shade'
import {
  BACK_EDGE,
  BACK_PANEL,
  BACK_SHEET,
  BACK_SHEET_EDGE,
  BACK_SHEET_TEXT,
  FOLDER_GAP,
  FOLDER_LABEL,
  FOLDER_NAME,
  FRONT_PANEL,
  FRONT_PANEL_EDGE,
  FRONT_SHEET,
  FRONT_SHEET_EDGE,
  RIBBON,
  RIBBON_FOLD,
  SHADOW,
  SHEET_TEXT,
  SHEET_TITLE,
} from './illustration-documents-outlines'
import { GroundShadow, Surface } from './illustration-light'
import {
  type Moves,
  readJump,
  readShare,
  readSwing,
  readVisit,
} from './illustration-motion'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const FRONT_SHEET_FOOT = { x: 125, y: 184 }
const FRONT_PANEL_FOOT = { x: 127, y: 190 }
const FRONT_PANEL_TILT = 14.3

const SHEET_IS_OUT = {
  leaves: { start: 1.6, end: 2.7 },
  returns: { start: 6.1, end: 7 },
}

const lookingSheet: Moves = {
  moveY(seconds) {
    const height = -27 * readVisit(seconds, SHEET_IS_OUT)
    const landing = { start: 7, end: 7.7, size: 1.6, swings: 1 }

    return height + readSwing(seconds, landing)
  },
  turn(seconds) {
    const looksLeft = readVisit(seconds, {
      leaves: { start: 2.7, end: 3.3 },
      returns: { start: 4, end: 4.7 },
    })

    const looksRight = readVisit(seconds, {
      leaves: { start: 4, end: 4.7 },
      returns: { start: 5.4, end: 6 },
    })

    return 4 * looksRight - 5 * looksLeft
  },
}

const followingSheet: Moves = {
  moveY(seconds) {
    return -5 * readVisit(seconds - 0.25, SHEET_IS_OUT)
  },
}

const givingPanel: Moves = {
  stretch(seconds) {
    const landing = { start: 7, end: 7.9, size: 0.02, swings: 1.5 }
    const givesWay = 0.035 * readVisit(seconds, SHEET_IS_OUT)

    return 1 - givesWay + readSwing(seconds, landing)
  },
}

const jumpingSheet: Moves = {
  moveY(seconds) {
    const throwUp = readJump(seconds, { start: 0, end: 0.62, height: 22 })
    const bounce = readJump(seconds, { start: 0.62, end: 0.84, height: 5 })

    return throwUp + bounce
  },
  turn(seconds) {
    const flight = readShare(seconds, { start: 0, end: 0.62 })

    return 4 * Math.sin(flight * 2 * Math.PI)
  },
}

const joltedSheet: Moves = {
  moveY(seconds) {
    return readJump(seconds, { start: 0.1, end: 0.55, height: 7 })
  },
}

const joltedPanel: Moves = {
  stretch(seconds) {
    const push = { start: 0, end: 1.2, size: 0.05, swings: 2 }

    return 1 - readSwing(seconds, push)
  },
}

function DocumentsPicture({ accent, isDetailed }: SceneProps) {
  const design = useDesign()

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Surface color={design.border} light={[0.3, 0.05]} path={BACK_EDGE} />
        <Surface
          color={design.border}
          light={[0.12, 0, -0.16]}
          path={BACK_PANEL}
        />
        <Surface color={design.border} light={[-0.3, -0.5]} path={FOLDER_GAP} />
      </Drawing>

      <Moving answer={joltedSheet} story={followingSheet}>
        <Drawing>
          <Surface
            color={design.accent}
            light={[-0.12, -0.2]}
            path={BACK_SHEET_EDGE}
          />
          <Surface color={design.accent} light={[0.5, 0.2]} path={BACK_SHEET} />
          <Path {...TEXT_LINE} d={BACK_SHEET_TEXT} />
        </Drawing>
      </Moving>

      <Moving
        answer={jumpingSheet}
        pivot={FRONT_SHEET_FOOT}
        story={lookingSheet}
      >
        <Drawing>
          <Surface
            color={design.accent}
            light={[-0.12, -0.2]}
            path={FRONT_SHEET_EDGE}
          />
          <Surface
            color={design.accent}
            light={[0.78, 0.42]}
            path={FRONT_SHEET}
          />
          <Path {...TEXT_LINE} d={SHEET_TITLE} strokeOpacity={0.42} />
          <Path {...TEXT_LINE} d={SHEET_TEXT} />
          <Surface color={accent} light={[0.36, 0.05, -0.12]} path={RIBBON} />
          <Surface light={[0.3, 0.12]} path={RIBBON_FOLD} />
        </Drawing>
      </Moving>

      <Moving
        answer={joltedPanel}
        hinge={FRONT_PANEL_TILT}
        pivot={FRONT_PANEL_FOOT}
        story={givingPanel}
      >
        <Drawing>
          <Surface
            color={design.border}
            light={[0.6, 0.2, -0.06]}
            path={FRONT_PANEL_EDGE}
          />
          <Surface
            color={design.border}
            light={[0.56, 0.08]}
            path={FRONT_PANEL}
          />
          {isDetailed && (
            <>
              <Surface
                color={design.accent}
                light={[0.6, 0.3]}
                path={FOLDER_LABEL}
              />
              <Path {...TEXT_LINE} d={FOLDER_NAME} strokeOpacity={0.3} />
            </>
          )}
        </Drawing>
      </Moving>
    </>
  )
}

const TEXT_LINE = {
  fill: 'none',
  stroke: SHADE,
  strokeLinecap: 'round',
  strokeOpacity: 0.16,
  strokeWidth: 4.2,
} as const

// A sheet comes out of an open folder, looks both ways and slides back in.
export const documentsScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [lookingSheet, followingSheet, givingPanel],
  answerMoves: [jumpingSheet, joltedSheet, joltedPanel],
  Picture: DocumentsPicture,
}

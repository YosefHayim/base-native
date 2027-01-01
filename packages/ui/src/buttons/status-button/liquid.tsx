import {
  type ComponentRef,
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useMovingPose } from '../../hooks/use-moving-pose'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { EndlessMove } from '../../motion/endless-move/endless-move'
import { keepShare, type LiquidBox, readFade } from '../../motion/liquid-body'
import { Text } from '../../words-and-labels/text/text'
import {
  findDent,
  readPressedColor,
  useEmptyLook,
  useLiquidPress,
} from '../press-movements/liquid/liquid'
import {
  type ButtonBox,
  isPlateDrained,
  readLiquidBody,
  readSize,
} from '../press-movements/liquid/places'
import { LiquidPlate } from '../press-movements/liquid/plate'
import {
  type PressMovementProps,
  SharedIsPlateDrained,
} from '../press-movements/press-movement'
import {
  addStatusToBody,
  type ButtonStatus,
  createStatusPose,
  isStatusStill,
  moveStatus,
  type StatusPose,
} from './places'

interface StatusOnPlate {
  status: ButtonStatus
  doneWord: string
  failedWord: string
}

// The button between them knows no status, so StatusButton tells its plate.
export const SharedButtonStatus = createContext<StatusOnPlate>({
  status: 'idle',
  doneWord: '',
  failedWord: '',
})

// The liquid plate of a button with a status. It draws together to a round body
// while it works, and opens again for the answer.
export function StatusLiquid({ children, ...press }: PressMovementProps) {
  const { plate, touch } = press
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const emptyLook = useEmptyLook(plate)
  const { status, doneWord, failedWord } = useContext(SharedButtonStatus)
  const statusPose = useMovingPose<StatusPose>({
    restingPose: createStatusPose(status),
    movePose: function moveOn({ pose, seconds }) {
      return moveStatus({ pose, status, height: plate.height, seconds })
    },
    isStill: function isThere(pose) {
      return isStatusStill(pose, status)
    },
  })
  const showsStatus =
    status != 'idle' || isStatusStill(statusPose, status) == false
  const { box, followWidth, isMoving, node, pose } = useLiquidPress(
    press,
    showsStatus,
  )
  const body = addStatusToBody(readLiquidBody(pose, box), {
    pose: statusPose,
    box,
  })
  let dent = findDent({ pose, plate, touch, width: box.width })
  let failedPlate = design.transparent
  let failedInk = design.destructiveInk
  let sideways = (body.left + body.right - box.width) / 2

  if (status == 'loading') {
    dent = null
  }

  if (plate.hasPlate) {
    failedPlate = design.destructive
    failedInk = design.destructiveForeground
  }

  if (isRightToLeft) {
    sideways = -sideways
  }

  const labelShare = keepShare(statusPose.springs.label.at)
  const labelLook = {
    // While the body draws together or opens, words fit only when it is wide.
    opacity: labelShare * readRoomForWords(body, box),
    transform: [
      { translateX: sideways },
      { translateY: (body.top + body.bottom - box.height) / 2 },
    ],
  }

  return (
    <View
      onLayout={followWidth}
      ref={node}
      style={[plate.look, isMoving && emptyLook]}
    >
      {isMoving && (
        <View aria-hidden={true} pointerEvents="none" style={styles.whole}>
          <LiquidPlate
            body={body}
            borderColor={plate.borderColor}
            buttonWidth={box.width}
            color={readPressedColor(press)}
            cover={{
              color: failedPlate,
              opacity: keepShare(statusPose.springs.danger.at),
            }}
            dent={dent}
            drain={{
              emptyColor: plate.disabledColor,
              fill: pose.springs.fill.at,
              speed: pose.springs.fill.speed,
            }}
          />
        </View>
      )}

      <View style={[styles.label, isMoving && labelLook]}>
        <SharedIsPlateDrained value={isPlateDrained(pose)}>
          {children}
        </SharedIsPlateDrained>
      </View>

      {showsStatus && (
        <View
          aria-hidden={true}
          pointerEvents="none"
          style={[styles.whole, { transform: [{ translateX: sideways }] }]}
        >
          {(status == 'loading' || statusPose.springs.ring.at > 0.01) && (
            <View
              style={[
                styles.middle,
                { opacity: keepShare(statusPose.springs.ring.at) },
              ]}
            >
              <WorkingRing
                color={plate.labelColor}
                side={RING_SIDE * readSize(box.height)}
              />
            </View>
          )}

          {(status == 'done' || statusPose.springs.doneWords.at > 0.01) && (
            <AnswerFace
              answer="done"
              body={body}
              box={box}
              ink={plate.labelColor}
              pose={statusPose}
              word={doneWord}
            />
          )}

          {(status == 'failed' || statusPose.springs.failedWords.at > 0.01) && (
            <AnswerFace
              answer="failed"
              body={body}
              box={box}
              ink={failedInk}
              pose={statusPose}
              word={failedWord}
            />
          )}
        </View>
      )}
    </View>
  )
}

interface AnswerFaceProps {
  answer: 'done' | 'failed'
  pose: StatusPose
  body: LiquidBox
  box: ButtonBox
  ink: string
  word: string
}

// The sign stands in the middle of the round body and moves aside as it opens.
// A button too narrow for the word shows the sign alone.
function AnswerFace({ answer, pose, body, box, ink, word }: AnswerFaceProps) {
  const themedLooks = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const wordNode = useRef<ComponentRef<typeof View>>(null)
  const [wordWidth, setWordWidth] = useState(0)
  const { springs } = pose
  const size = readSize(box.height)
  const side = Math.max(Math.round(18 * size), SMALLEST_SIGN)
  const gap = 8 * size
  const room = box.width - WORD_MARGIN * 2 * size
  const hasWord = wordWidth > 0 && side + gap + wordWidth <= room
  let shown = springs.doneWords.at
  let wayFromMiddle = 0

  useLayoutEffect(function measureWord() {
    const frame = wordNode.current?.getBoundingClientRect()

    setWordWidth(frame?.width ?? 0)
  }, [])

  if (answer == 'failed') {
    shown = springs.failedWords.at
  }

  if (hasWord) {
    wayFromMiddle = ((gap + wordWidth) / 2) * (1 - readOpenShare(body, box))
  }

  if (isRightToLeft) {
    wayFromMiddle = -wayFromMiddle
  }

  return (
    <View style={[styles.middle, { gap, opacity: keepShare(shown) }]}>
      <View style={{ transform: [{ translateX: wayFromMiddle }] }}>
        {answer == 'done' && (
          <CheckSign color={ink} drawnShare={springs.line.at} side={side} />
        )}
        {answer == 'failed' && <ProblemSign color={ink} side={side} />}
      </View>

      <View
        ref={wordNode}
        style={[
          hasWord == false && styles.unseenWord,
          hasWord && { opacity: readRoomForWords(body, box) },
        ]}
      >
        <Text numberOfLines={1} style={[themedLooks.word, { color: ink }]}>
          {word}
        </Text>
      </View>
    </View>
  )
}

interface SignProps {
  color: string
  side: number
}

interface CheckSignProps extends SignProps {
  drawnShare: number
}

function WorkingRing({ color, side }: SignProps) {
  const isMotionReduced = useReducedMotion()

  return (
    <EndlessMove isPaused={isMotionReduced} stops={RING_STOPS}>
      <Svg fill="none" height={side} viewBox="0 0 22 22" width={side}>
        <Circle
          cx={11}
          cy={11}
          opacity={0.28}
          r={RING_RADIUS}
          stroke={color}
          strokeWidth={1.5}
        />
        <Circle
          cx={11}
          cy={11}
          r={RING_RADIUS}
          stroke={color}
          strokeDasharray={[RING_LENGTH * 0.28, RING_LENGTH]}
          strokeLinecap="round"
          strokeWidth={1.5}
        />
      </Svg>
    </EndlessMove>
  )
}

function CheckSign({ color, side, drawnShare }: CheckSignProps) {
  const drawnLength = CHECK_LENGTH * keepShare(drawnShare)

  return (
    <Svg fill="none" height={side} viewBox="0 0 18 18" width={side}>
      {drawnShare > 0.01 && (
        <Path
          d="M3.6 9.6 7.2 13.2 14.4 5"
          stroke={color}
          strokeDasharray={[drawnLength, CHECK_LENGTH * 2]}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
      )}
    </Svg>
  )
}

function ProblemSign({ color, side }: SignProps) {
  return (
    <Svg fill="none" height={side} viewBox="0 0 18 18" width={side}>
      <Circle cx={9} cy={9} r={7} stroke={color} strokeWidth={1.5} />
      <Path
        d="M9 5.4v4.2M9 12.4v.1"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

// 0 is drawn together to a round body, 1 is as wide as at rest.
function readOpenShare(body: LiquidBox, box: ButtonBox): number {
  if (box.width <= box.height) {
    return 1
  }

  return readFade(body.right - body.left, box.height, box.width)
}

function readRoomForWords(body: LiquidBox, box: ButtonBox): number {
  return readFade(readOpenShare(body, box), 0.55, 0.95)
}

const RING_SIDE = 22
const RING_RADIUS = 10
const RING_LENGTH = 2 * Math.PI * RING_RADIUS
const RING_STOPS = [
  { rotateDegrees: 0 },
  { rotateDegrees: 360, milliseconds: 1100 },
]
const CHECK_LENGTH = 17
const SMALLEST_SIGN = 14
const WORD_MARGIN = 6

const styles = StyleSheet.create({
  whole: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  label: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '100%',
  },
  middle: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unseenWord: {
    position: 'absolute',
    opacity: 0,
  },
})

function createStyles(design: Design) {
  const themedLooks = StyleSheet.create({
    word: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return themedLooks
}

prepareStyles(createStyles)

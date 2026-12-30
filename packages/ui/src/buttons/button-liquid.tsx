import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useMovingPose } from '../hooks/use-moving-pose'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { EndlessMove } from '../motion/endless-move'
import { keepShare, readFade } from '../motion/liquid-body'
import { Text } from '../words-and-labels/text'
import {
  ButtonLiquidBody,
  type ButtonPaint,
  type ButtonTouch,
  readWholeBody,
} from './button-liquid-body'
import {
  type ButtonBox,
  type ButtonGoal,
  type ButtonMoment,
  type ButtonNudge,
  type ButtonPose,
  type ButtonSplit,
  createRestingPose,
  isButtonStill,
  moveButton,
  readSize,
  splitButton,
} from './button-liquid-pose'

export interface ButtonInk {
  label: string
  failed: string
  firstChoice: string
  secondChoice: string
}

export interface ButtonFaceWords {
  done: string
  failed: string
  yes: string
  no: string
}

interface ButtonLiquidProps {
  // The label with its icon. It always keeps its place, seen or not.
  children: ReactNode
  height: number
  corner: number
  moment: ButtonMoment
  isPressed: boolean
  // At rest the button's own plate is seen instead.
  isBodyShown: boolean
  // With classic movement every state stands there at once.
  isMoving: boolean
  touch: ButtonTouch | null
  nudge: ButtonNudge
  canLieFlat: boolean
  paint: ButtonPaint
  ink: ButtonInk
  words: ButtonFaceWords
  // Beside "Yes", when the button has an icon that can be seen there.
  choiceIcon: ReactNode
  // Between the body and the label, so a drop on its way hides no words.
  unreadCount: ReactNode
  split: ButtonSplit | null
  onSplit: (split: ButtonSplit) => void
  onRestChange: (isAtRest: boolean) => void
}

interface FaceProps {
  pose: ButtonPose
  box: ButtonBox
  ink: string
  word: string
}

interface SignProps {
  color: string
  side: number
}

interface CheckSignProps extends SignProps {
  drawnShare: number
}

type ViewInstance = ComponentRef<typeof View>

export function ButtonLiquid({
  children,
  height,
  corner,
  moment,
  isPressed,
  isBodyShown,
  isMoving,
  touch,
  nudge,
  canLieFlat,
  paint,
  ink,
  words,
  choiceIcon,
  unreadCount,
  split,
  onSplit,
  onRestChange,
}: ButtonLiquidProps) {
  const isRightToLeft = useRightToLeft()
  const place = useRef<ViewInstance>(null)
  const [width, setWidth] = useState(0)
  const box = { width, height, corner: Math.min(corner, height / 2) }
  const goal: ButtonGoal = {
    moment,
    isPressed,
    box,
    split: split ?? { start: 0, firstEnd: 0, secondStart: 0, end: width },
    nudge,
    canLieFlat,
  }

  // The two choices are measured before the button can come apart for them.
  if (moment == 'asking' && split == null) {
    goal.moment = 'rest'
  }

  const restingPose = createRestingPose(goal)
  const movingPose = useMovingPose<ButtonPose>({
    restingPose,
    movePose: function moveOn({ pose, seconds }) {
      return moveButton({ pose, goal, seconds })
    },
    isStill: function isThere(pose) {
      return isButtonStill(pose, goal)
    },
  })
  let pose = movingPose

  if (isMoving == false) {
    pose = restingPose
  }

  const isAtRest = isMoving == false || isButtonStill(pose, goal)
  const tellRest = useEffectEvent(onRestChange)

  useEffect(
    function followRest() {
      tellRest(isAtRest)
    },
    [isAtRest],
  )

  useLayoutEffect(
    function measureBeforeMoving() {
      if (isBodyShown) {
        const frame = place.current?.getBoundingClientRect()

        setWidth(frame?.width ?? 0)
      }
    },
    [isBodyShown],
  )

  function followWidth({ nativeEvent }: LayoutChangeEvent) {
    if (isBodyShown) {
      setWidth(nativeEvent.layout.width)
    }
  }

  const { springs } = pose
  const body = readWholeBody(pose, box)
  const bodyWidth = body.right - body.left
  const isDrawnIn = pose.moment == 'working' || springs.ring.at > 0.01
  let labelRoom = 1

  // While the body draws together or opens, words fit only when it is wide.
  if (width > height) {
    labelRoom = readFade(readOpenShare(bodyWidth, box), 0.55, 0.95)
  }

  let shift = (body.left + body.right - width) / 2

  if (isRightToLeft) {
    shift = -shift
  }

  let labelLook = null
  let unmeasuredColor = paint.plate

  if (springs.fill.at < 0.5) {
    unmeasuredColor = paint.drained
  }

  if (isBodyShown) {
    labelLook = {
      opacity: keepShare(springs.label.at) * labelRoom,
      transform: [
        { translateX: shift },
        { translateY: (body.top + body.bottom - height) / 2 },
      ],
    }
  }

  return (
    <>
      <View
        aria-hidden={true}
        onLayout={followWidth}
        pointerEvents="none"
        ref={place}
        style={styles.whole}
      >
        {isBodyShown && width == 0 && (
          <View
            style={[
              styles.whole,
              {
                top: springs.flat.at,
                backgroundColor: unmeasuredColor,
                borderRadius: box.corner,
              },
              paint.border != null && [
                styles.lined,
                { borderColor: paint.border },
              ],
            ]}
          />
        )}

        {isBodyShown && width > 0 && (
          <ButtonLiquidBody
            box={box}
            isRightToLeft={isRightToLeft}
            paint={paint}
            pose={pose}
            touch={touch}
          />
        )}
      </View>

      {unreadCount}

      <View style={[styles.label, labelLook]}>{children}</View>

      {isBodyShown && (
        <View
          aria-hidden={true}
          pointerEvents="none"
          style={[styles.whole, { transform: [{ translateX: shift }] }]}
        >
          {isDrawnIn && (
            <View
              style={[styles.middle, { opacity: keepShare(springs.ring.at) }]}
            >
              <WorkingRing color={ink.label} side={RING_SIDE * readSize(box)} />
            </View>
          )}

          {(moment == 'done' || springs.doneWords.at > 0.01) && (
            <StatusFace
              box={box}
              ink={ink.label}
              pose={pose}
              status="done"
              word={words.done}
            />
          )}

          {(moment == 'failed' || springs.failedWords.at > 0.01) && (
            <StatusFace
              box={box}
              ink={ink.failed}
              pose={pose}
              status="failed"
              word={words.failed}
            />
          )}
        </View>
      )}

      {(moment == 'asking' || springs.choiceWords.at > 0.01) && (
        <Choices
          box={box}
          icon={choiceIcon}
          ink={ink}
          onSplit={onSplit}
          pose={pose}
          split={split}
          words={words}
        />
      )}
    </>
  )
}

interface StatusFaceProps extends FaceProps {
  status: 'done' | 'failed'
}

// The sign stands in the middle of the round body and moves aside as it opens.
// A button too narrow for the word shows the sign alone.
function StatusFace({ status, pose, box, ink, word }: StatusFaceProps) {
  const themedLooks = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const wordNode = useRef<ViewInstance>(null)
  const [wordWidth, setWordWidth] = useState(0)
  const { springs } = pose
  const size = readSize(box)
  const side = readSignSide(box)
  const gap = 8 * size
  const body = readWholeBody(pose, box)
  const openShare = readOpenShare(body.right - body.left, box)
  const room = box.width - WORD_MARGIN * 2 * size
  const hasWord = wordWidth > 0 && side + gap + wordWidth <= room
  let shown = springs.doneWords.at
  let wayFromMiddle = 0

  useLayoutEffect(function measureWord() {
    const frame = wordNode.current?.getBoundingClientRect()

    setWordWidth(frame?.width ?? 0)
  }, [])

  if (status == 'failed') {
    shown = springs.failedWords.at
  }

  if (hasWord) {
    wayFromMiddle = ((gap + wordWidth) / 2) * (1 - openShare)
  }

  if (isRightToLeft) {
    wayFromMiddle = -wayFromMiddle
  }

  return (
    <View style={[styles.middle, { gap, opacity: keepShare(shown) }]}>
      <View style={{ transform: [{ translateX: wayFromMiddle }] }}>
        {status == 'done' && (
          <CheckSign color={ink} drawnShare={springs.line.at} side={side} />
        )}
        {status == 'failed' && <ProblemSign color={ink} side={side} />}
      </View>

      <View
        ref={wordNode}
        style={[
          hasWord == false && styles.unseenWord,
          hasWord && { opacity: readFade(openShare, 0.55, 0.95) },
        ]}
      >
        <Text numberOfLines={1} style={[themedLooks.words, { color: ink }]}>
          {word}
        </Text>
      </View>
    </View>
  )
}

interface ChoicesProps {
  box: ButtonBox
  pose: ButtonPose
  ink: ButtonInk
  words: ButtonFaceWords
  icon: ReactNode
  split: ButtonSplit | null
  onSplit: (split: ButtonSplit) => void
}

function Choices({
  box,
  pose,
  ink,
  words,
  icon,
  split,
  onSplit,
}: ChoicesProps) {
  const themedLooks = useStyles(createStyles)
  const { width: screenWidth } = useWindowDimensions()
  const isRightToLeft = useRightToLeft()
  const firstNode = useRef<ViewInstance>(null)
  const secondNode = useRef<ViewInstance>(null)
  const { springs } = pose
  const size = readSize(box)
  const shown = keepShare(springs.choiceWords.at)
  const body = readWholeBody(pose, box)
  const isMeasured = split != null

  function readChoiceWidth(wordsWidth: number) {
    const comfortable = wordsWidth + CHOICE_PADDING * 2 * size

    return Math.max(comfortable, SMALLEST_CHOICE)
  }

  const measureChoices = useEffectEvent(function measureChoices() {
    const first = firstNode.current?.getBoundingClientRect()
    const second = secondNode.current?.getBoundingClientRect()

    if (first == null || second == null || box.width == 0) {
      return
    }

    // Unmeasured they both stand at the start of the button.
    let roomAtEnd = screenWidth - SCREEN_MARGIN - first.left - box.width

    if (isRightToLeft) {
      roomAtEnd = first.right - box.width - SCREEN_MARGIN
    }

    onSplit(
      splitButton({
        box,
        first: readChoiceWidth(first.width),
        second: readChoiceWidth(second.width),
        roomAtEnd,
      }),
    )
  })

  useLayoutEffect(
    function comeApartForTheWords() {
      if (isMeasured == false && box.width > 0) {
        measureChoices()
      }
    },
    [box.width, isMeasured],
  )

  let firstPlace = {}
  let secondPlace = {}
  let firstOpacity = 0
  let secondOpacity = 0

  if (isMeasured) {
    firstPlace = { start: body.left, width: springs.firstEnd.at - body.left }
    secondPlace = {
      start: springs.secondStart.at,
      width: body.right - springs.secondStart.at,
    }
    firstOpacity = shown * readFade(springs.choices.at, 0.1, 0.8)
    secondOpacity = shown * readFade(springs.choices.at, 0.3, 0.9)
  }

  const row = { height: box.height, gap: 8 * size }

  return (
    <View
      aria-hidden={true}
      pointerEvents="none"
      style={[styles.whole, isMeasured == false && styles.roomToMeasure]}
    >
      <View
        ref={firstNode}
        style={[styles.choice, row, firstPlace, { opacity: firstOpacity }]}
      >
        {icon}
        <Text
          numberOfLines={1}
          style={[themedLooks.words, { color: ink.firstChoice }]}
        >
          {words.yes}
        </Text>
      </View>

      <View
        ref={secondNode}
        style={[styles.choice, row, secondPlace, { opacity: secondOpacity }]}
      >
        {icon != null && (
          <KeepSign color={ink.secondChoice} side={readSignSide(box)} />
        )}
        <Text
          numberOfLines={1}
          style={[themedLooks.words, { color: ink.secondChoice }]}
        >
          {words.no}
        </Text>
      </View>
    </View>
  )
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

function KeepSign({ color, side }: SignProps) {
  return (
    <Svg fill="none" height={side} viewBox="0 0 18 18" width={side}>
      <Path
        d="M6.6 4 3.4 7.2l3.2 3.2M3.8 7.2h6.4a4 4 0 0 1 0 8H7.4"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

export function LockSign({ color, side }: SignProps) {
  return (
    <Svg fill="none" height={side} viewBox="0 0 18 18" width={side}>
      <Path
        d="M6 8V5.8a3 3 0 0 1 6 0V8M5.8 8h6.4a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5.8a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

// 0 is drawn together to a round body, 1 is as wide as at rest.
function readOpenShare(bodyWidth: number, box: ButtonBox): number {
  if (box.width <= box.height) {
    return 1
  }

  return readFade(bodyWidth, box.height, box.width)
}

function readSignSide(box: ButtonBox): number {
  return Math.max(Math.round(18 * readSize(box)), SMALLEST_SIGN)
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
const CHOICE_PADDING = 12
const SMALLEST_CHOICE = 44
const SCREEN_MARGIN = 8

const styles = StyleSheet.create({
  whole: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  // Words are as wide as they are, also those of a button narrower than them.
  roomToMeasure: {
    end: 'auto',
    width: 1000,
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
  lined: {
    borderWidth: 1,
  },
  unseenWord: {
    position: 'absolute',
    opacity: 0,
  },
  choice: {
    position: 'absolute',
    top: 0,
    start: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
})

function createStyles(design: Design) {
  const themedLooks = StyleSheet.create({
    words: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return themedLooks
}

prepareStyles(createStyles)

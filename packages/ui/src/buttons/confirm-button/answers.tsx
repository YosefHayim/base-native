import {
  type ComponentRef,
  type ReactNode,
  useEffectEvent,
  useLayoutEffect,
  useRef,
} from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import {
  drawNeck,
  drawRoundTip,
  keepShare,
  putAcross,
  readDent,
  readFade,
} from '../../motion/liquid-body'
import { Text } from '../../words-and-labels/text/text'
import type { ButtonTouch } from '../button/touch'
import {
  type ButtonBox,
  readCorner,
  readSize,
} from '../press-movements/liquid/places'
import { LiquidPicture, LiquidPlate } from '../press-movements/liquid/plate'
import type { ButtonPlate } from '../press-movements/press-movement'
import {
  type AnswerPlaces,
  type AnswersPose,
  findAnswerNeck,
  placeAnswers,
  readAnswersBody,
} from './places'

interface AnswerBodiesProps {
  pose: AnswersPose
  box: ButtonBox
  plate: ButtonPlate
  yesColor: string
  touch: ButtonTouch | null
}

// The plate of the button while it comes apart, stands as two or joins again.
export function AnswerBodies({
  pose,
  box,
  plate,
  yesColor,
  touch,
}: AnswerBodiesProps) {
  const design = useDesign()
  const { springs } = pose
  const body = readAnswersBody(pose, box)
  const usualPlate = {
    borderColor: plate.borderColor,
    buttonWidth: box.width,
    color: plate.color,
  }
  const dent = findAnswerDent({ pose, box, touch })

  if (pose.isSplit == false) {
    return <LiquidPlate {...usualPlate} body={body} dent={dent} />
  }

  const firstEnd = springs.firstEnd.at
  const secondStart = springs.secondStart.at
  const innerCorner = readCorner(box, springs.innerRoundness.at)
  const colorShare = keepShare(springs.colors.at)
  const neck = findAnswerNeck(pose, box)
  const putPoint = putAcross(box.height / 2)
  let firstDent = null
  let secondDent = null

  if (dent != null && dent.across < firstEnd) {
    firstDent = dent
  }

  if (dent != null && dent.across > secondStart) {
    secondDent = dent
  }

  const firstTip = drawRoundTip(
    {
      center: firstEnd - innerCorner,
      radius: innerCorner,
      length: springs.tip.at,
      toward: 1,
    },
    putPoint,
  )
  const secondTip = drawRoundTip(
    {
      center: secondStart + innerCorner,
      radius: innerCorner,
      length: springs.tip.at,
      toward: -1,
    },
    putPoint,
  )

  return (
    <>
      <LiquidPlate
        {...usualPlate}
        body={{ ...body, right: firstEnd, rightCorner: innerCorner }}
        cover={{ color: yesColor, opacity: colorShare }}
        dent={firstDent}
        tipPath={firstTip}
      />
      <LiquidPlate
        {...usualPlate}
        body={{ ...body, left: secondStart, leftCorner: innerCorner }}
        cover={{ color: design.secondary, opacity: colorShare }}
        dent={secondDent}
        tipPath={secondTip}
      />

      {neck != null && (
        <LiquidPicture
          buttonWidth={box.width}
          end={secondStart + box.height}
          height={box.height}
          start={firstEnd - box.height}
        >
          <Path d={drawNeck(neck, putPoint)} fill={plate.color} />
        </LiquidPicture>
      )}
    </>
  )
}

interface AnswerWordsProps {
  pose: AnswersPose
  box: ButtonBox
  yes: string
  no: string
  yesInk: string
  // Beside "Yes", when the icon of the button can be seen there.
  icon: ReactNode
  // Null until the words are measured, because the button comes apart for them.
  places: AnswerPlaces | null
  onMeasure: (places: AnswerPlaces) => void
}

export function AnswerWords({
  pose,
  box,
  yes,
  no,
  yesInk,
  icon,
  places,
  onMeasure,
}: AnswerWordsProps) {
  const design = useDesign()
  const themedLooks = useStyles(createStyles)
  const { width: screenWidth } = useWindowDimensions()
  const isRightToLeft = useRightToLeft()
  const yesNode = useRef<ComponentRef<typeof View>>(null)
  const noNode = useRef<ComponentRef<typeof View>>(null)
  const { springs } = pose
  const size = readSize(box.height)
  const body = readAnswersBody(pose, box)
  const shown = keepShare(springs.words.at)
  const isMeasured = places != null

  function readAnswerWidth(wordsWidth: number) {
    return Math.max(wordsWidth + ANSWER_PADDING * 2 * size, SMALLEST_ANSWER)
  }

  const measureWords = useEffectEvent(function measureWords() {
    const first = yesNode.current?.getBoundingClientRect()
    const second = noNode.current?.getBoundingClientRect()

    if (first == null || second == null) {
      return
    }

    // Unmeasured they both stand at the start of the button.
    let roomAtEnd = screenWidth - SCREEN_MARGIN - first.left - box.width

    if (isRightToLeft) {
      roomAtEnd = first.right - box.width - SCREEN_MARGIN
    }

    onMeasure(
      placeAnswers({
        box,
        first: readAnswerWidth(first.width),
        second: readAnswerWidth(second.width),
        roomAtEnd,
      }),
    )
  })

  useLayoutEffect(
    function comeApartForTheWords() {
      if (isMeasured == false && box.width > 0) {
        measureWords()
      }
    },
    [box.width, isMeasured],
  )

  let yesPlace = {}
  let noPlace = {}
  let yesOpacity = 0
  let noOpacity = 0

  if (isMeasured) {
    yesPlace = { start: body.left, width: springs.firstEnd.at - body.left }
    noPlace = {
      start: springs.secondStart.at,
      width: body.right - springs.secondStart.at,
    }
    yesOpacity = shown * readFade(springs.colors.at, 0.1, 0.8)
    noOpacity = shown * readFade(springs.colors.at, 0.3, 0.9)
  }

  const row = { height: box.height, gap: 8 * size }
  const signSide = Math.max(Math.round(18 * size), SMALLEST_SIGN)

  return (
    <View
      aria-hidden={true}
      pointerEvents="none"
      style={[styles.whole, isMeasured == false && styles.roomToMeasure]}
    >
      <View
        ref={yesNode}
        style={[styles.answer, row, yesPlace, { opacity: yesOpacity }]}
      >
        {icon}
        <Text numberOfLines={1} style={[themedLooks.words, { color: yesInk }]}>
          {yes}
        </Text>
      </View>

      <View
        ref={noNode}
        style={[styles.answer, row, noPlace, { opacity: noOpacity }]}
      >
        {icon != null && (
          <KeepSign color={design.secondaryForeground} side={signSide} />
        )}
        <Text
          numberOfLines={1}
          style={[themedLooks.words, { color: design.secondaryForeground }]}
        >
          {no}
        </Text>
      </View>
    </View>
  )
}

interface TouchedAnswers {
  pose: AnswersPose
  box: ButtonBox
  touch: ButtonTouch | null
}

function findAnswerDent({ pose, box, touch }: TouchedAnswers) {
  const press = pose.springs.press.at

  if (Math.abs(press) < 0.01) {
    return null
  }

  return readDent({
    across: touch?.across ?? box.width / 2,
    down: touch?.down ?? 0.5,
    press: press * readSize(box.height),
  })
}

interface KeepSignProps {
  color: string
  side: number
}

function KeepSign({ color, side }: KeepSignProps) {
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

const ANSWER_PADDING = 12
const SMALLEST_ANSWER = 44
const SMALLEST_SIGN = 14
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
  answer: {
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

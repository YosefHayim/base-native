import {
  type ComponentRef,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  type KeyDownEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import { useDesign } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useMovingPose } from '../hooks/use-moving-pose'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { readButtonHeight, useButtonPlate, usePressMovement } from './button'
import { joinableControls } from './button-joint'
import { ButtonNote } from './button-note'
import {
  type ButtonTouch,
  readButtonTouch,
  readTouchMargin,
} from './button-touch'
import { AnswerBodies, AnswerWords } from './confirm-button-answers'
import {
  type AnswerPlaces,
  type AnswersGoal,
  type AnswersPose,
  areAnswersStill,
  createAnswersPose,
  isWhole,
  moveAnswers,
} from './confirm-button-pose'
import { type PressedButton, pressedButton } from './pressed-button'
import {
  StatusButton,
  type StatusButtonProps,
  type StatusButtonWords,
} from './status-button'
import { useButtonQuestion } from './use-button-question'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    confirmButton: ConfirmButtonWords
  }
}

export interface ConfirmButtonWords {
  yes: string
  no: string
}

const englishWords = {
  yes: 'Yes',
  no: 'No',
}

interface ConfirmButtonProps
  extends Omit<StatusButtonProps, 'renderFace' | 'words'> {
  // Asked before every `onPress`. The button comes apart into the two answers.
  question: string
  words?: SomeWords<ConfirmButtonWords & StatusButtonWords> | undefined
}

// A button that asks once more before it runs. A yes nearly always starts some
// work, so it stands on StatusButton and can show how that goes.
export function ConfirmButton({
  question,
  words: passedWords,
  onPress,
  onPressIn,
  status = 'idle',
  style,
  ...button
}: ConfirmButtonProps) {
  const { disabled: isDisabled = false, icon, label, variant } = button
  const design = useDesign()
  const plate = useButtonPlate(button)
  const words = useWords('confirmButton', englishWords, passedWords)
  const isRightToLeft = useRightToLeft()
  const isStill = usePressMovement(button) == null
  const buttonNode = useRef<ComponentRef<typeof View>>(null)
  const buttonThatAsked = useRef<PressedButton | null>(null)
  const [width, setWidth] = useState(0)
  const [places, setPlaces] = useState<AnswerPlaces | null>(null)
  const [touch, setTouch] = useState<ButtonTouch | null>(null)
  const [isPressed, setIsPressed] = useState(false)
  const [heldStatus, setHeldStatus] = useState(status)
  const { isAsking, safeAnswerNode, ask, takeBack, refuseDoublePress } =
    useButtonQuestion({
      buttonNode,
      subject: readSubject(),
      hasAnswers: places != null,
    })
  const box = {
    width,
    height: plate.height,
    corner: Math.min(plate.corner, plate.height / 2),
  }
  const goal: AnswersGoal = {
    // The answers are measured before the button can come apart for them.
    isAsking: isAsking && places != null,
    isPressed,
    box,
    places: places ?? { start: 0, firstEnd: 0, secondStart: 0, end: width },
  }
  const restingPose = createAnswersPose(goal)
  const movingPose = useMovingPose<AnswersPose>({
    restingPose,
    movePose: function moveOn({ pose: lastPose, seconds }) {
      return moveAnswers({ pose: lastPose, goal, seconds })
    },
    isStill: function areThere(lastPose) {
      return areAnswersStill(lastPose, goal)
    },
  })
  let pose = movingPose

  if (isStill) {
    pose = restingPose
  }

  // The reason stands beside the button or over what is under it.
  const canSayWhy = pickReason() != null

  // While the answers stand in its place, the button waits behind them.
  const isApart = goal.isAsking || isWhole(pose) == false

  if (isApart == false && heldStatus != status) {
    setHeldStatus(status)
  }

  useLayoutEffect(
    function measureBeforeItAsks() {
      if (isAsking) {
        const frame = buttonNode.current?.getBoundingClientRect()

        setWidth(frame?.width ?? 0)
      }
    },
    [isAsking],
  )

  function pickReason(): string | undefined {
    if (isDisabled) {
      return button.disabledReason
    }

    if (status == 'failed') {
      return button.failedReason
    }

    return undefined
  }

  // What would run after a yes. Null while the button can't run anything.
  function readSubject(): string | null {
    if (isDisabled || status == 'loading') {
      return null
    }

    return [label, question, words.yes, words.no].join('\n')
  }

  function rememberTouch(event: GestureResponderEvent) {
    const frame = buttonNode.current?.getBoundingClientRect()

    setTouch(readButtonTouch({ event, frame, isRightToLeft }))
  }

  function handleButtonPressIn(event: GestureResponderEvent) {
    rememberTouch(event)
    onPressIn?.(event)
  }

  function askFirst() {
    buttonThatAsked.current = pressedButton.read()
    setPlaces(null)
    ask()
  }

  function handleAnswerPressIn(event: GestureResponderEvent) {
    rememberTouch(event)
    setIsPressed(true)
  }

  function handleAnswerPressOut() {
    setIsPressed(false)
  }

  function handleYes() {
    if (refuseDoublePress()) {
      return
    }

    takeBack()
    setIsPressed(false)

    // A toast that this press calls for comes out of the button, not the answer.
    if (buttonThatAsked.current != null) {
      pressedButton.remember(buttonThatAsked.current)
    }

    onPress?.()
  }

  function handleNo() {
    takeBack()
    setIsPressed(false)
  }

  // The question goes, and nothing behind it, such as a dialog, closes with it.
  function keepByEscape(event: KeyDownEvent) {
    if (event.nativeEvent.key != 'Escape') {
      return
    }

    event.preventDefault()
    event.stopPropagation()
    takeBack()
  }

  function pickYesColors() {
    if (variant == 'destructive') {
      return { plate: design.destructive, ink: design.destructiveForeground }
    }

    return { plate: design.primary, ink: design.primaryForeground }
  }

  // Its icon has the color of the plate, so it can only stand on such a plate.
  function pickYesIcon(): ReactNode {
    const hasColoredPlate = variant != 'outline' && variant != 'secondary'
    const isIconOnly = plate.width != null

    if (plate.hasPlate && hasColoredPlate && isIconOnly == false) {
      return icon
    }

    return null
  }

  function showFace(iconAndLabel: ReactNode) {
    return (
      <View style={{ opacity: pose.springs.label.at }}>{iconAndLabel}</View>
    )
  }

  const yesColors = pickYesColors()
  const { outlineColor } = StyleSheet.flatten(style) ?? {}
  const ringLook = outlineColor != null && { outlineColor }
  const answer = {
    accessibilityHint: question,
    accessibilityRole: 'button',
    hitSlop: readTouchMargin(plate.height),
    onKeyDown: keepByEscape,
    onPressIn: handleAnswerPressIn,
    onPressOut: handleAnswerPressOut,
  } as const
  const answerLook = {
    height: plate.height,
    borderRadius: plate.corner,
  }

  return (
    <View style={[style, (isApart || canSayWhy) && styles.aboveNeighbors]}>
      <View
        aria-hidden={isAsking}
        pointerEvents={pickPointerEvents(isAsking)}
        ref={buttonNode}
        style={[{ width: plate.width }, isApart && styles.unseen]}
      >
        <StatusButton
          {...button}
          aria-busy={status == 'loading' || undefined}
          focusable={isAsking == false}
          onPress={askFirst}
          onPressIn={handleButtonPressIn}
          renderFace={showFace}
          status={heldStatus}
          style={ringLook}
          words={passedWords}
        />
      </View>

      {isApart && (
        <View aria-hidden={true} pointerEvents="none" style={styles.whole}>
          <AnswerBodies
            box={box}
            plate={plate}
            pose={pose}
            touch={touch}
            yesColor={yesColors.plate}
          />
        </View>
      )}

      {(isAsking || isApart) && (
        <AnswerWords
          box={box}
          icon={pickYesIcon()}
          no={words.no}
          onMeasure={setPlaces}
          places={places}
          pose={pose}
          yes={words.yes}
          yesInk={yesColors.ink}
        />
      )}

      {isAsking && places != null && (
        <>
          <Pressable
            {...answer}
            accessibilityLabel={words.yes}
            onPress={handleYes}
            style={[
              styles.answer,
              answerLook,
              ringLook,
              { start: places.start, width: places.firstEnd - places.start },
            ]}
          />
          {/* A press between the two answers is no answer. */}
          <View
            aria-hidden={true}
            style={[
              styles.answer,
              {
                start: places.firstEnd,
                width: places.secondStart - places.firstEnd,
                height: plate.height,
              },
            ]}
          />
          <Pressable
            {...answer}
            accessibilityLabel={words.no}
            onPress={handleNo}
            ref={safeAnswerNode}
            style={[
              styles.answer,
              answerLook,
              ringLook,
              {
                start: places.secondStart,
                width: places.end - places.secondStart,
              },
            ]}
          />
          <ButtonNote
            buttonHeight={plate.height}
            key={question}
            lowerBy={0}
            reach={places.end}
            words={question}
          />
        </>
      )}

      <Announcement words={pickQuestion(isAsking, question)} />
    </View>
  )
}

function pickPointerEvents(isAsking: boolean) {
  if (isAsking) {
    return 'none'
  }

  return 'auto'
}

function pickQuestion(isAsking: boolean, question: string): string {
  if (isAsking) {
    return question
  }

  return ''
}

const styles = StyleSheet.create({
  aboveNeighbors: {
    zIndex: 1,
  },
  unseen: {
    opacity: 0,
  },
  whole: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  answer: {
    position: 'absolute',
    top: 0,
  },
})

joinableControls.set(ConfirmButton, readButtonHeight)

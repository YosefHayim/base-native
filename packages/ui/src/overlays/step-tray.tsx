import { useRef, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'
import { useVibration } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { StepTrayCard, type StepTrayStep } from './step-tray-card'
import {
  findStepIndex,
  isSecondTap,
  pickEarlierStepId,
  pickNextStepId,
} from './step-tray-rules'
import { StepTrayWindow } from './step-tray-window'

export type { StepTrayStep } from './step-tray-card'

// Over the app, or standing in the page like any other card.
export type StepTrayLayout = 'window' | 'page'

interface StepPlace {
  position: number
  count: number
}

interface StepTrayWords extends Pick<SharedWords, 'back' | 'close'> {
  describeStep: (place: StepPlace) => string
}

const englishWords = {
  // Only heard, with a screen reader.
  describeStep({ position, count }: StepPlace) {
    return `Step ${position} of ${count}`
  },
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    stepTray: StepTrayWords
  }
}

interface StepTrayProps {
  steps: readonly StepTrayStep[]
  // The id of the step, when the app decides. Without it the tray does.
  step?: string
  defaultStep?: string
  onStepChange?: (stepId: string) => void
  // The button of the last step was pressed.
  onFinish?: () => void
  layout?: StepTrayLayout
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  backLabel?: string
  closeLabel?: string
  // Room for the home indicator of the phone.
  bottomInset?: number
  style?: StyleProp<ViewStyle>
}

export function StepTray({
  steps,
  step: chosenStep,
  defaultStep,
  onStepChange,
  onFinish,
  layout = 'window',
  open,
  defaultOpen = false,
  onOpenChange,
  backLabel,
  closeLabel,
  bottomInset = 0,
  style,
}: StepTrayProps) {
  const words = useWords('stepTray', englishWords, {
    back: backLabel,
    close: closeLabel,
  })
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [currentStep, setCurrentStep] = useOwnValue(chosenStep, defaultStep)

  const stepIndex = findStepIndex(steps, currentStep)
  const [shownIndex, setShownIndex] = useState(stepIndex)
  const [slidesFrom, setSlidesFrom] = useState(0)
  const [wasOpen, setWasOpen] = useState(isOpen)
  const lastPressedAt = useRef(Number.NEGATIVE_INFINITY)

  if (shownIndex != stepIndex) {
    setShownIndex(stepIndex)
    setSlidesFrom(readSide(shownIndex, stepIndex, isRightToLeft))
  }

  // Opened again it starts over, and not at the step where it was closed.
  if (wasOpen != isOpen) {
    setWasOpen(isOpen)
  }

  if (wasOpen == false && isOpen && chosenStep == null) {
    const firstIndex = findStepIndex(steps, defaultStep)

    setCurrentStep(defaultStep)
    setShownIndex(firstIndex)
    setSlidesFrom(0)
  }

  function goTo(stepId: string) {
    vibrate('tick')
    setCurrentStep(stepId)
    onStepChange?.(stepId)
  }

  // The tray can still be pressed while it goes away.
  function close() {
    if (isOpen) {
      changeOpen(false)
    }
  }

  function goNext() {
    const pressedAt = Date.now()
    const isGoingAway = layout == 'window' && isOpen == false

    if (isGoingAway || isSecondTap(pressedAt, lastPressedAt.current)) {
      return
    }

    lastPressedAt.current = pressedAt

    const nextStepId = pickNextStepId(steps, stepIndex)

    if (nextStepId != null) {
      goTo(nextStepId)
      return
    }

    vibrate('success')
    close()
    onFinish?.()
  }

  function goBack() {
    const earlierStepId = pickEarlierStepId(steps, stepIndex)

    if (earlierStepId != null) {
      goTo(earlierStepId)
      return
    }

    close()
  }

  const cardProps = {
    steps,
    stepIndex,
    slidesFrom,
    backLabel: words.back,
    closeLabel: words.close,
    spokenPlace: words.describeStep({
      position: stepIndex + 1,
      count: steps.length,
    }),
    onNext: goNext,
    onBack: goBack,
  }

  if (layout == 'page') {
    return (
      <View style={style}>
        <StepTrayCard {...cardProps} onClose={null} />
      </View>
    )
  }

  return (
    <StepTrayWindow
      bottomInset={bottomInset}
      card={cardProps}
      isOpen={isOpen}
      label={steps[stepIndex]?.title ?? ''}
      onBack={goBack}
      onClose={close}
      style={style}
    />
  )
}

function readSide(
  fromIndex: number,
  toIndex: number,
  isRightToLeft: boolean,
): number {
  const isLater = toIndex > fromIndex

  if (isLater == isRightToLeft) {
    return -1
  }

  return 1
}

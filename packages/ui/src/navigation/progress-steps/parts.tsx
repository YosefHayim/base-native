import type { ReactNode } from 'react'
import { Pressable, type StyleProp, type ViewStyle } from 'react-native'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { englishProgressStepsWords } from './words'

export interface ProgressStep {
  id: string
  // Only for the layout "horizontalIcons". Without it, the number of the step.
  mark?: string
  name: string
  // Only for the layout "vertical".
  description?: string
}

export type ProgressStepsLayout =
  'horizontal' | 'horizontalIcons' | 'vertical' | 'verticalMinimal'

export type ProgressStepStatus = 'complete' | 'current' | 'upcoming'

export interface ProgressStepsProps {
  currentLead?: string
  layout?: ProgressStepsLayout
  // Id of the current step, when the app keeps it.
  value?: string
  // Without it, the first step.
  defaultValue?: string
  onValueChange?: (stepId: string) => void
  steps: readonly ProgressStep[]
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface StepPlace {
  currentIndex: number
  layout: ProgressStepsLayout
  stepCount: number
  stepIndex: number
}

// Which step the person is on, kept here or by the app.
export function useCurrentStep({
  currentLead,
  value,
  defaultValue,
  onValueChange,
  steps,
}: ProgressStepsProps) {
  const words = useWords('progressSteps', englishProgressStepsWords)
  const [currentId, chooseStep] = useOwnValue(
    value,
    defaultValue ?? steps[0]?.id,
    onValueChange,
  )

  const currentIndex = steps.findIndex(function hasCurrentId(step) {
    return step.id == currentId
  })
  const currentStep = steps[currentIndex]

  return {
    lead: currentLead ?? words.currentStep,
    currentIndex,
    currentStep,
    chooseStep,
  }
}

interface ProgressStepButtonProps {
  children: ReactNode
  name: string
  isCurrent: boolean
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  onPress: () => void
}

export function ProgressStepButton({
  children,
  name,
  isCurrent,
  style,
  pressedStyle,
  onPress,
}: ProgressStepButtonProps) {
  return (
    <Pressable
      accessibilityLabel={name}
      accessibilityRole="button"
      aria-selected={isCurrent}
      onPress={onPress}
      style={function pickStepLook({ pressed }) {
        return [style, pressed && pressedStyle]
      }}
    >
      {children}
    </Pressable>
  )
}

export function readStepStatus(
  stepIndex: number,
  currentIndex: number,
): ProgressStepStatus {
  if (currentIndex < 0) {
    return 'upcoming'
  }

  if (stepIndex < currentIndex) {
    return 'complete'
  }

  if (stepIndex == currentIndex) {
    return 'current'
  }

  return 'upcoming'
}

export function readEarlierStatus(
  stepIndex: number,
  currentIndex: number,
): ProgressStepStatus {
  if (stepIndex == 0) {
    return 'upcoming'
  }

  const earlierIndex = stepIndex - 1

  return readStepStatus(earlierIndex, currentIndex)
}

export function isHorizontalLayout(layout: ProgressStepsLayout): boolean {
  return layout == 'horizontal' || layout == 'horizontalIcons'
}

interface MarkerLabelFields {
  layout: ProgressStepsLayout
  status: ProgressStepStatus
  step: ProgressStep
  stepIndex: number
}

// Nothing stands for the check mark of a finished step.
export function readMarkerLabel({
  layout,
  status,
  step,
  stepIndex,
}: MarkerLabelFields): string | null {
  if (layout == 'horizontalIcons' && step.mark != null) {
    return step.mark
  }

  if (status == 'complete') {
    return null
  }

  return String(stepIndex + 1)
}

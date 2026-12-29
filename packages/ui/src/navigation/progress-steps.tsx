import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { CheckMark } from '../icons/check-mark'
import { Entrance, type EntrancePreset } from '../motion/entrance'

export interface ProgressStep {
  id: string
  mark: string
  name: string
  description: string
}

export type ProgressStepsLayout =
  'horizontal' | 'horizontalIcons' | 'vertical' | 'verticalMinimal'

type ProgressStepStatus = 'complete' | 'current' | 'upcoming'

interface ProgressStepsProps {
  currentLead: string
  layout: ProgressStepsLayout
  // Id of the current step, when the app keeps it.
  value?: string
  // Without it, the first step.
  defaultValue?: string
  onValueChange?: (stepId: string) => void
  steps: readonly ProgressStep[]
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface StepPlace {
  currentIndex: number
  layout: ProgressStepsLayout
  stepCount: number
  stepIndex: number
}

interface MarkerLabelFields {
  layout: ProgressStepsLayout
  status: ProgressStepStatus
  step: ProgressStep
  stepIndex: number
}

interface StepFaceProps {
  place: StepPlace
  status: ProgressStepStatus
  step: ProgressStep
}

interface ProgressStepControlProps {
  onChoose: (stepId: string) => void
  place: StepPlace
  step: ProgressStep
}

interface ProgressTrackProps {
  currentIndex: number
  layout: ProgressStepsLayout
  onChoose: (stepId: string) => void
  steps: readonly ProgressStep[]
}

interface ConnectorProps {
  isHidden: boolean
  status: ProgressStepStatus
}

interface StepMarkerProps {
  label: string | null
  status: ProgressStepStatus
}

interface MinimalFaceProps {
  status: ProgressStepStatus
  step: ProgressStep
}

interface CurrentReadoutProps {
  currentLead: string
  currentStep: ProgressStep | null
}

type MarkerLook =
  Looks['markerCurrent'] | Looks['markerComplete'] | Looks['markerUpcoming']

type MarkerTextLook = Looks['markerTextFilled'] | Looks['markerTextUpcoming']

type TitleLook =
  Looks['titleCurrent'] | Looks['titleComplete'] | Looks['titleUpcoming']

type ConnectorLook = Looks['connectorComplete'] | Looks['connectorWaiting']

type StepFrameLook =
  Looks['horizontalStep'] | Looks['verticalStep'] | Looks['minimalStep']

type TrackLook = Looks['horizontalTrack'] | Looks['verticalTrack']

function StepMarker({ label, status }: StepMarkerProps) {
  const looks = useLooks(describeLooks)
  const markerLook = pickMarkerLook(status, looks)
  const isCheck = label == null

  if (isCheck) {
    return (
      <View style={[looks.marker, markerLook, looks.markerCheck]}>
        <CheckMark />
      </View>
    )
  }

  const textLook = pickMarkerTextLook(status, looks)

  return (
    <View style={[looks.marker, markerLook]}>
      <Text style={[looks.markerText, textLook]}>{label}</Text>
    </View>
  )
}

function HorizontalConnector({ isHidden, status }: ConnectorProps) {
  const looks = useLooks(describeLooks)

  if (isHidden) {
    return <View style={looks.connectorSpacer} />
  }

  const connectorLook = pickConnectorLook(status, looks)

  return <View style={[looks.horizontalConnector, connectorLook]} />
}

function VerticalConnector({ isHidden, status }: ConnectorProps) {
  const looks = useLooks(describeLooks)

  if (isHidden) {
    return null
  }

  const connectorLook = pickConnectorLook(status, looks)

  return <View style={[looks.verticalConnector, connectorLook]} />
}

function HorizontalFace({ place, status, step }: StepFaceProps) {
  const looks = useLooks(describeLooks)
  const isFirst = place.stepIndex == 0
  const lastIndex = place.stepCount - 1
  const isLast = place.stepIndex == lastIndex
  const earlierStatus = readEarlierStatus(place.stepIndex, place.currentIndex)

  const markerLabel = readMarkerLabel({
    layout: place.layout,
    status,
    step,
    stepIndex: place.stepIndex,
  })
  const titleLook = pickTitleLook(status, looks)

  return (
    <>
      <View style={looks.markerRow}>
        <HorizontalConnector isHidden={isFirst} status={earlierStatus} />
        <StepMarker label={markerLabel} status={status} />
        <HorizontalConnector isHidden={isLast} status={status} />
      </View>

      <Text style={[looks.title, looks.titleCentered, titleLook]}>
        {step.name}
      </Text>
    </>
  )
}

function VerticalFace({ place, status, step }: StepFaceProps) {
  const looks = useLooks(describeLooks)
  const lastIndex = place.stepCount - 1
  const isLast = place.stepIndex == lastIndex

  const markerLabel = readMarkerLabel({
    layout: place.layout,
    status,
    step,
    stepIndex: place.stepIndex,
  })
  const titleLook = pickTitleLook(status, looks)

  return (
    <>
      <View style={looks.rail}>
        <StepMarker label={markerLabel} status={status} />
        <VerticalConnector isHidden={isLast} status={status} />
      </View>

      <View style={looks.words}>
        <Text style={[looks.title, looks.titleBesideMarker, titleLook]}>
          {step.name}
        </Text>
        <Text style={looks.supporting}>{step.description}</Text>
      </View>
    </>
  )
}

function MinimalFace({ status, step }: MinimalFaceProps) {
  const looks = useLooks(describeLooks)
  const titleLook = pickTitleLook(status, looks)

  return <Text style={[looks.title, titleLook]}>{step.name}</Text>
}

function StepFace(face: StepFaceProps) {
  const isHorizontal = isHorizontalLayout(face.place.layout)

  if (isHorizontal) {
    return (
      <HorizontalFace
        place={face.place}
        status={face.status}
        step={face.step}
      />
    )
  }

  const isVertical = face.place.layout == 'vertical'

  if (isVertical) {
    return (
      <VerticalFace place={face.place} status={face.status} step={face.step} />
    )
  }

  return <MinimalFace status={face.status} step={face.step} />
}

function ProgressStepControl({
  onChoose,
  place,
  step,
}: ProgressStepControlProps) {
  const looks = useLooks(describeLooks)
  const status = readStepStatus(place.stepIndex, place.currentIndex)
  const isCurrent = status == 'current'
  const frameLook = pickStepFrame(place.layout, looks)

  function handleStepPress() {
    onChoose(step.id)
  }

  function pickStepLook({ pressed }: PressableStateCallbackType) {
    const isReached = place.layout == 'verticalMinimal' && status != 'upcoming'
    const stepLooks: StyleProp<ViewStyle>[] = [frameLook]

    if (isReached) {
      stepLooks.push(looks.minimalStepReached)
    }

    if (pressed) {
      stepLooks.push(looks.stepPressed)
    }

    return stepLooks
  }

  return (
    <Pressable
      accessibilityLabel={step.name}
      accessibilityRole="button"
      accessibilityState={{ selected: isCurrent }}
      onPress={handleStepPress}
      style={pickStepLook}
    >
      <StepFace place={place} status={status} step={step} />
    </Pressable>
  )
}

function ProgressTrack({
  currentIndex,
  layout,
  onChoose,
  steps,
}: ProgressTrackProps) {
  const looks = useLooks(describeLooks)
  const stepCount = steps.length
  const trackLook = pickTrackLook(layout, looks)

  function showStep(step: ProgressStep, stepIndex: number) {
    const place: StepPlace = {
      currentIndex,
      layout,
      stepCount,
      stepIndex,
    }

    return (
      <ProgressStepControl
        key={step.id}
        onChoose={onChoose}
        place={place}
        step={step}
      />
    )
  }

  return <View style={trackLook}>{steps.map(showStep)}</View>
}

function CurrentReadout({ currentLead, currentStep }: CurrentReadoutProps) {
  const looks = useLooks(describeLooks)
  const isThereNoCurrentStep = currentStep == null

  if (isThereNoCurrentStep) {
    return null
  }

  const readout = `${currentLead} ${currentStep.name}`

  return <Text style={looks.readout}>{readout}</Text>
}

export function ProgressSteps({
  currentLead,
  layout,
  value,
  defaultValue,
  onValueChange,
  steps,
  style,
  entrance,
}: ProgressStepsProps) {
  const looks = useLooks(describeLooks)
  const [storedId, setStoredId] = useState(defaultValue ?? steps[0]?.id)
  const currentId = value ?? storedId

  function chooseStep(stepId: string) {
    setStoredId(stepId)
    onValueChange?.(stepId)
  }

  const currentIndex = readStepIndex(steps, currentId)
  const currentStep = readStepAt(steps, currentIndex)

  return (
    // One box carries the look and the given style, so margins apply once.
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <CurrentReadout currentLead={currentLead} currentStep={currentStep} />

      <ProgressTrack
        currentIndex={currentIndex}
        layout={layout}
        onChoose={chooseStep}
        steps={steps}
      />
    </Entrance>
  )
}

const PROGRESS_TITLE_SIZE = 15
const connectorThickness = 2
const markerBorderWidth = 2

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: design.dialogMaxWidth,
      maxWidth: '100%',
      gap: design.dialogGap,
    },
    readout: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    horizontalTrack: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      width: '100%',
    },
    verticalTrack: {
      flexDirection: 'column',
      alignItems: 'stretch',
      width: '100%',
    },
    horizontalStep: {
      flex: 1,
      alignItems: 'center',
      gap: design.captionGap,
    },
    verticalStep: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: design.actionGap,
    },
    minimalStep: {
      alignItems: 'flex-start',
      paddingVertical: design.actionGap,
      paddingStart: design.buttonPaddingSmall,
      borderStartWidth: 3,
      borderStartColor: design.border,
    },
    minimalStepReached: {
      borderStartColor: design.primary,
    },
    stepPressed: {
      opacity: design.disabledOpacity,
    },
    markerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'stretch',
    },
    marker: {
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      borderRadius: design.controlHeightSmall / 2,
      borderWidth: markerBorderWidth,
      alignItems: 'center',
      justifyContent: 'center',
    },
    markerCurrent: {
      backgroundColor: design.primary,
      borderColor: design.primary,
    },
    markerComplete: {
      backgroundColor: design.primary,
      borderColor: design.primary,
    },
    markerUpcoming: {
      backgroundColor: design.background,
      borderColor: design.mutedForeground,
    },
    markerCheck: {
      backgroundColor: design.background,
    },
    markerText: {
      fontSize: design.labelSize,
      fontWeight: '500',
      textAlign: 'center',
    },
    markerTextFilled: {
      color: design.primaryForeground,
    },
    markerTextUpcoming: {
      color: design.mutedForeground,
    },
    horizontalConnector: {
      flex: 1,
      height: connectorThickness,
    },
    connectorSpacer: {
      flex: 1,
    },
    connectorComplete: {
      backgroundColor: design.primary,
    },
    connectorWaiting: {
      backgroundColor: design.mutedForeground,
    },
    rail: {
      width: design.controlHeightSmall,
      alignItems: 'center',
    },
    verticalConnector: {
      width: connectorThickness,
      flexGrow: 1,
      minHeight: design.dialogGap,
    },
    words: {
      flex: 1,
      gap: design.switchInset,
      paddingBottom: design.dialogGap,
    },
    // As tall as the marker, so the title sits on the middle of the circle.
    titleBesideMarker: {
      lineHeight: design.controlHeightSmall,
    },
    title: {
      fontSize: PROGRESS_TITLE_SIZE,
      fontWeight: '500',
    },
    titleCentered: {
      textAlign: 'center',
    },
    titleCurrent: {
      color: design.primaryInk,
      fontWeight: '700',
    },
    titleComplete: {
      color: design.foreground,
    },
    titleUpcoming: {
      color: design.mutedForeground,
    },
    supporting: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function readStepStatus(
  stepIndex: number,
  currentIndex: number,
): ProgressStepStatus {
  const isThereNoCurrent = currentIndex < 0

  if (isThereNoCurrent) {
    return 'upcoming'
  }

  const isBeforeCurrent = stepIndex < currentIndex

  if (isBeforeCurrent) {
    return 'complete'
  }

  const isCurrent = stepIndex == currentIndex

  if (isCurrent) {
    return 'current'
  }

  return 'upcoming'
}

function readEarlierStatus(
  stepIndex: number,
  currentIndex: number,
): ProgressStepStatus {
  const isFirst = stepIndex == 0

  if (isFirst) {
    return 'upcoming'
  }

  const earlierIndex = stepIndex - 1

  return readStepStatus(earlierIndex, currentIndex)
}

function readStepIndex(
  steps: readonly ProgressStep[],
  stepId: string | undefined,
): number {
  function hasSameId(step: ProgressStep): boolean {
    const isSameStep = step.id == stepId

    return isSameStep
  }

  return steps.findIndex(hasSameId)
}

function readStepAt(
  steps: readonly ProgressStep[],
  stepIndex: number,
): ProgressStep | null {
  const step = steps[stepIndex]

  const isMissing = step == null

  if (isMissing) {
    return null
  }

  return step
}

function isHorizontalLayout(layout: ProgressStepsLayout): boolean {
  const isHorizontal = layout == 'horizontal'

  if (isHorizontal) {
    return true
  }

  const isHorizontalIcons = layout == 'horizontalIcons'

  return isHorizontalIcons
}

function readMarkerLabel(marker: MarkerLabelFields): string | null {
  const isIcons = marker.layout == 'horizontalIcons'

  if (isIcons) {
    return marker.step.mark
  }

  const isComplete = marker.status == 'complete'

  if (isComplete) {
    return null
  }

  const firstDisplayedNumber = 1
  const stepNumber = marker.stepIndex + firstDisplayedNumber

  return String(stepNumber)
}

function pickMarkerLook(status: ProgressStepStatus, looks: Looks): MarkerLook {
  switch (status) {
    case 'current':
      return looks.markerCurrent

    case 'complete':
      return looks.markerComplete

    case 'upcoming':
      return looks.markerUpcoming
  }
}

function pickMarkerTextLook(
  status: ProgressStepStatus,
  looks: Looks,
): MarkerTextLook {
  switch (status) {
    case 'current':
      return looks.markerTextFilled

    case 'complete':
      return looks.markerTextFilled

    case 'upcoming':
      return looks.markerTextUpcoming
  }
}

function pickTitleLook(status: ProgressStepStatus, looks: Looks): TitleLook {
  switch (status) {
    case 'current':
      return looks.titleCurrent

    case 'complete':
      return looks.titleComplete

    case 'upcoming':
      return looks.titleUpcoming
  }
}

function pickConnectorLook(
  status: ProgressStepStatus,
  looks: Looks,
): ConnectorLook {
  switch (status) {
    case 'complete':
      return looks.connectorComplete

    case 'current':
      return looks.connectorWaiting

    case 'upcoming':
      return looks.connectorWaiting
  }
}

function pickStepFrame(
  layout: ProgressStepsLayout,
  looks: Looks,
): StepFrameLook {
  const isHorizontal = isHorizontalLayout(layout)

  if (isHorizontal) {
    return looks.horizontalStep
  }

  const isVertical = layout == 'vertical'

  if (isVertical) {
    return looks.verticalStep
  }

  return looks.minimalStep
}

function pickTrackLook(layout: ProgressStepsLayout, looks: Looks): TrackLook {
  const isHorizontal = isHorizontalLayout(layout)

  if (isHorizontal) {
    return looks.horizontalTrack
  }

  return looks.verticalTrack
}

prepareLooks(describeLooks)

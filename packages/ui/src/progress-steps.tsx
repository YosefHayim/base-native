import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

const connectorThickness = 2
const markerBorderWidth = 2

export interface ProgressStep {
  id: string
  mark: string
  name: string
  supporting: string
}

export type ProgressStepsLayout =
  | 'horizontal'
  | 'horizontalIcons'
  | 'vertical'
  | 'verticalMinimal'

type ProgressStepStatus = 'complete' | 'current' | 'upcoming'

interface ProgressStepsProps {
  completeMark: string
  currentLead: string
  layout: ProgressStepsLayout
  startingId: string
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
  completeMark: string
  layout: ProgressStepsLayout
  status: ProgressStepStatus
  step: ProgressStep
  stepIndex: number
}

interface StepFaceProps {
  completeMark: string
  place: StepPlace
  status: ProgressStepStatus
  step: ProgressStep
}

interface ProgressStepControlProps {
  completeMark: string
  onChoose: (stepId: string) => void
  place: StepPlace
  step: ProgressStep
}

interface ProgressTrackProps {
  completeMark: string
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
  label: string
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

function readStepIndex(steps: readonly ProgressStep[], stepId: string): number {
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

function readMarkerLabel(marker: MarkerLabelFields): string {
  const isIcons = marker.layout == 'horizontalIcons'

  if (isIcons) {
    return marker.step.mark
  }

  const isComplete = marker.status == 'complete'

  if (isComplete) {
    return marker.completeMark
  }

  const firstDisplayedNumber = 1
  const stepNumber = marker.stepIndex + firstDisplayedNumber

  return String(stepNumber)
}

const looks = StyleSheet.create({
  frame: {
    width: theme.dialogMaxWidth,
    gap: theme.actionGap,
  },
  readout: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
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
    gap: theme.captionGap,
  },
  verticalStep: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: theme.actionGap,
  },
  minimalStep: {
    alignItems: 'flex-start',
    paddingVertical: theme.captionGap,
  },
  markerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  marker: {
    width: theme.controlHeightSmall,
    height: theme.controlHeightSmall,
    borderRadius: theme.controlHeightSmall / 2,
    borderWidth: markerBorderWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerCurrent: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  markerComplete: {
    backgroundColor: theme.foreground,
    borderColor: theme.foreground,
  },
  markerUpcoming: {
    backgroundColor: theme.background,
    borderColor: theme.mutedForeground,
  },
  markerText: {
    fontSize: theme.labelSize,
    fontWeight: '500',
    textAlign: 'center',
  },
  markerTextFilled: {
    color: theme.primaryForeground,
  },
  markerTextUpcoming: {
    color: theme.mutedForeground,
  },
  horizontalConnector: {
    flex: 1,
    height: connectorThickness,
  },
  connectorSpacer: {
    flex: 1,
  },
  connectorComplete: {
    backgroundColor: theme.foreground,
  },
  connectorWaiting: {
    backgroundColor: theme.mutedForeground,
  },
  rail: {
    width: theme.controlHeightSmall,
    alignItems: 'center',
  },
  verticalConnector: {
    width: connectorThickness,
    flexGrow: 1,
    minHeight: theme.dialogGap,
  },
  words: {
    flex: 1,
    gap: theme.captionGap,
    paddingBottom: theme.actionGap,
  },
  title: {
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  titleCentered: {
    textAlign: 'center',
  },
  titleCurrent: {
    color: theme.primary,
  },
  titleComplete: {
    color: theme.foreground,
  },
  titleUpcoming: {
    color: theme.mutedForeground,
  },
  supporting: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

type MarkerLook =
  | typeof looks.markerCurrent
  | typeof looks.markerComplete
  | typeof looks.markerUpcoming

type MarkerTextLook =
  | typeof looks.markerTextFilled
  | typeof looks.markerTextUpcoming

type TitleLook =
  | typeof looks.titleCurrent
  | typeof looks.titleComplete
  | typeof looks.titleUpcoming

type ConnectorLook =
  | typeof looks.connectorComplete
  | typeof looks.connectorWaiting

type StepFrameLook =
  | typeof looks.horizontalStep
  | typeof looks.verticalStep
  | typeof looks.minimalStep

type TrackLook = typeof looks.horizontalTrack | typeof looks.verticalTrack

function pickMarkerLook(status: ProgressStepStatus): MarkerLook {
  switch (status) {
    case 'current':
      return looks.markerCurrent

    case 'complete':
      return looks.markerComplete

    case 'upcoming':
      return looks.markerUpcoming
  }
}

function pickMarkerTextLook(status: ProgressStepStatus): MarkerTextLook {
  switch (status) {
    case 'current':
      return looks.markerTextFilled

    case 'complete':
      return looks.markerTextFilled

    case 'upcoming':
      return looks.markerTextUpcoming
  }
}

function pickTitleLook(status: ProgressStepStatus): TitleLook {
  switch (status) {
    case 'current':
      return looks.titleCurrent

    case 'complete':
      return looks.titleComplete

    case 'upcoming':
      return looks.titleUpcoming
  }
}

function pickConnectorLook(status: ProgressStepStatus): ConnectorLook {
  switch (status) {
    case 'complete':
      return looks.connectorComplete

    case 'current':
      return looks.connectorWaiting

    case 'upcoming':
      return looks.connectorWaiting
  }
}

function pickStepFrame(layout: ProgressStepsLayout): StepFrameLook {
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

function pickTrackLook(layout: ProgressStepsLayout): TrackLook {
  const isHorizontal = isHorizontalLayout(layout)

  if (isHorizontal) {
    return looks.horizontalTrack
  }

  return looks.verticalTrack
}

function StepMarker({ label, status }: StepMarkerProps) {
  const markerLook = pickMarkerLook(status)
  const textLook = pickMarkerTextLook(status)

  return (
    <View style={[looks.marker, markerLook]}>
      <Text style={[looks.markerText, textLook]}>{label}</Text>
    </View>
  )
}

function HorizontalConnector({ isHidden, status }: ConnectorProps) {
  if (isHidden) {
    return <View style={looks.connectorSpacer} />
  }

  const connectorLook = pickConnectorLook(status)

  return <View style={[looks.horizontalConnector, connectorLook]} />
}

function VerticalConnector({ isHidden, status }: ConnectorProps) {
  if (isHidden) {
    return null
  }

  const connectorLook = pickConnectorLook(status)

  return <View style={[looks.verticalConnector, connectorLook]} />
}

function HorizontalFace({ completeMark, place, status, step }: StepFaceProps) {
  const isFirst = place.stepIndex == 0
  const lastIndex = place.stepCount - 1
  const isLast = place.stepIndex == lastIndex
  const earlierStatus = readEarlierStatus(place.stepIndex, place.currentIndex)

  const markerLabel = readMarkerLabel({
    completeMark,
    layout: place.layout,
    status,
    step,
    stepIndex: place.stepIndex,
  })
  const titleLook = pickTitleLook(status)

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

function VerticalFace({ completeMark, place, status, step }: StepFaceProps) {
  const lastIndex = place.stepCount - 1
  const isLast = place.stepIndex == lastIndex

  const markerLabel = readMarkerLabel({
    completeMark,
    layout: place.layout,
    status,
    step,
    stepIndex: place.stepIndex,
  })
  const titleLook = pickTitleLook(status)

  return (
    <>
      <View style={looks.rail}>
        <StepMarker label={markerLabel} status={status} />
        <VerticalConnector isHidden={isLast} status={status} />
      </View>

      <View style={looks.words}>
        <Text style={[looks.title, titleLook]}>{step.name}</Text>
        <Text style={looks.supporting}>{step.supporting}</Text>
      </View>
    </>
  )
}

function MinimalFace({ status, step }: MinimalFaceProps) {
  const titleLook = pickTitleLook(status)

  return <Text style={[looks.title, titleLook]}>{step.name}</Text>
}

function StepFace(face: StepFaceProps) {
  const isHorizontal = isHorizontalLayout(face.place.layout)

  if (isHorizontal) {
    return (
      <HorizontalFace
        completeMark={face.completeMark}
        place={face.place}
        status={face.status}
        step={face.step}
      />
    )
  }

  const isVertical = face.place.layout == 'vertical'

  if (isVertical) {
    return (
      <VerticalFace
        completeMark={face.completeMark}
        place={face.place}
        status={face.status}
        step={face.step}
      />
    )
  }

  return <MinimalFace status={face.status} step={face.step} />
}

function ProgressStepControl({
  completeMark,
  onChoose,
  place,
  step,
}: ProgressStepControlProps) {
  const status = readStepStatus(place.stepIndex, place.currentIndex)
  const isCurrent = status == 'current'
  const frameLook = pickStepFrame(place.layout)

  function handleStepPress() {
    onChoose(step.id)
  }

  return (
    <Pressable
      accessibilityLabel={step.name}
      accessibilityRole="button"
      accessibilityState={{ selected: isCurrent }}
      onPress={handleStepPress}
      style={frameLook}
    >
      <StepFace
        completeMark={completeMark}
        place={place}
        status={status}
        step={step}
      />
    </Pressable>
  )
}

function ProgressTrack({
  completeMark,
  currentIndex,
  layout,
  onChoose,
  steps,
}: ProgressTrackProps) {
  const stepCount = steps.length
  const trackLook = pickTrackLook(layout)

  function showStep(step: ProgressStep, stepIndex: number) {
    const place: StepPlace = {
      currentIndex,
      layout,
      stepCount,
      stepIndex,
    }

    return (
      <ProgressStepControl
        completeMark={completeMark}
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
  const isThereNoCurrentStep = currentStep == null

  if (isThereNoCurrentStep) {
    return null
  }

  const readout = `${currentLead} ${currentStep.name}`

  return <Text style={looks.readout}>{readout}</Text>
}

export function ProgressSteps({
  completeMark,
  currentLead,
  layout,
  startingId,
  steps,
  style,
  entrance = 'rise',
}: ProgressStepsProps) {
  const [currentId, setCurrentId] = useState(startingId)

  function chooseStep(stepId: string) {
    setCurrentId(stepId)
  }

  const currentIndex = readStepIndex(steps, currentId)
  const currentStep = readStepAt(steps, currentIndex)

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <View style={[looks.frame, style]}>
        <CurrentReadout currentLead={currentLead} currentStep={currentStep} />

        <ProgressTrack
          completeMark={completeMark}
          currentIndex={currentIndex}
          layout={layout}
          onChoose={chooseStep}
          steps={steps}
        />
      </View>
    </Entrance>
  )
}

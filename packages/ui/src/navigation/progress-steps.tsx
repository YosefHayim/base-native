import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useOwnValue } from '../hooks/use-own-value'
import { CheckMark } from '../icons/check-mark'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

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
  Styles['markerCurrent'] | Styles['markerComplete'] | Styles['markerUpcoming']

type MarkerTextLook = Styles['markerTextFilled'] | Styles['markerTextUpcoming']

type TitleLook =
  Styles['titleCurrent'] | Styles['titleComplete'] | Styles['titleUpcoming']

type ConnectorLook = Styles['connectorComplete'] | Styles['connectorWaiting']

type StepFrameLook =
  Styles['horizontalStep'] | Styles['verticalStep'] | Styles['minimalStep']

type TrackLook = Styles['horizontalTrack'] | Styles['verticalTrack']

function StepMarker({ label, status }: StepMarkerProps) {
  const styles = useStyles(createStyles)
  const markerLook = pickMarkerLook(status, styles)
  const isCheck = label == null

  if (isCheck) {
    return (
      <View style={[styles.marker, markerLook, styles.markerCheck]}>
        <CheckMark />
      </View>
    )
  }

  const textLook = pickMarkerTextLook(status, styles)

  return (
    <View style={[styles.marker, markerLook]}>
      <Text style={[styles.markerText, textLook]}>{label}</Text>
    </View>
  )
}

function HorizontalConnector({ isHidden, status }: ConnectorProps) {
  const styles = useStyles(createStyles)

  if (isHidden) {
    return <View style={styles.connectorSpacer} />
  }

  const connectorLook = pickConnectorLook(status, styles)

  return <View style={[styles.horizontalConnector, connectorLook]} />
}

function VerticalConnector({ isHidden, status }: ConnectorProps) {
  const styles = useStyles(createStyles)

  if (isHidden) {
    return null
  }

  const connectorLook = pickConnectorLook(status, styles)

  return <View style={[styles.verticalConnector, connectorLook]} />
}

function HorizontalFace({ place, status, step }: StepFaceProps) {
  const styles = useStyles(createStyles)
  const lastIndex = place.stepCount - 1
  const earlierStatus = readEarlierStatus(place.stepIndex, place.currentIndex)

  const markerLabel = readMarkerLabel({
    layout: place.layout,
    status,
    step,
    stepIndex: place.stepIndex,
  })
  const titleLook = pickTitleLook(status, styles)

  return (
    <>
      <View style={styles.markerRow}>
        <HorizontalConnector
          isHidden={place.stepIndex == 0}
          status={earlierStatus}
        />
        <StepMarker label={markerLabel} status={status} />
        <HorizontalConnector
          isHidden={place.stepIndex == lastIndex}
          status={status}
        />
      </View>

      <Text style={[styles.title, styles.titleCentered, titleLook]}>
        {step.name}
      </Text>
    </>
  )
}

function VerticalFace({ place, status, step }: StepFaceProps) {
  const styles = useStyles(createStyles)
  const lastIndex = place.stepCount - 1

  const markerLabel = readMarkerLabel({
    layout: place.layout,
    status,
    step,
    stepIndex: place.stepIndex,
  })
  const titleLook = pickTitleLook(status, styles)

  return (
    <>
      <View style={styles.rail}>
        <StepMarker label={markerLabel} status={status} />
        <VerticalConnector
          isHidden={place.stepIndex == lastIndex}
          status={status}
        />
      </View>

      <View style={styles.words}>
        <Text style={[styles.title, styles.titleBesideMarker, titleLook]}>
          {step.name}
        </Text>
        <Text style={styles.supporting}>{step.description}</Text>
      </View>
    </>
  )
}

function MinimalFace({ status, step }: MinimalFaceProps) {
  const styles = useStyles(createStyles)
  const titleLook = pickTitleLook(status, styles)

  return <Text style={[styles.title, titleLook]}>{step.name}</Text>
}

function StepFace(face: StepFaceProps) {
  if (isHorizontalLayout(face.place.layout)) {
    return (
      <HorizontalFace
        place={face.place}
        status={face.status}
        step={face.step}
      />
    )
  }

  if (face.place.layout == 'vertical') {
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
  const styles = useStyles(createStyles)
  const status = readStepStatus(place.stepIndex, place.currentIndex)
  const frameLook = pickStepFrame(place.layout, styles)

  function handleStepPress() {
    onChoose(step.id)
  }

  function pickStepLook({ pressed }: PressableStateCallbackType) {
    const isReached = place.layout == 'verticalMinimal' && status != 'upcoming'
    const stepLooks: StyleProp<ViewStyle>[] = [frameLook]

    if (isReached) {
      stepLooks.push(styles.minimalStepReached)
    }

    if (pressed) {
      stepLooks.push(styles.stepPressed)
    }

    return stepLooks
  }

  return (
    <Pressable
      accessibilityLabel={step.name}
      accessibilityRole="button"
      aria-selected={status == 'current'}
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
  const styles = useStyles(createStyles)
  const stepCount = steps.length
  const trackLook = pickTrackLook(layout, styles)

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
  const styles = useStyles(createStyles)

  if (currentStep == null) {
    return null
  }

  const readout = `${currentLead} ${currentStep.name}`

  return <Text style={styles.readout}>{readout}</Text>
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
  const styles = useStyles(createStyles)
  const [currentId, chooseStep] = useOwnValue(
    value,
    defaultValue ?? steps[0]?.id,
    onValueChange,
  )

  const currentIndex = readStepIndex(steps, currentId)
  const currentStep = readStepAt(steps, currentIndex)

  return (
    // One box carries the look and the given style, so margins apply once.
    <Entrance preset={entrance} style={[styles.frame, style]}>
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

function readStepStatus(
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

function readEarlierStatus(
  stepIndex: number,
  currentIndex: number,
): ProgressStepStatus {
  if (stepIndex == 0) {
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
    return step.id == stepId
  }

  return steps.findIndex(hasSameId)
}

function readStepAt(
  steps: readonly ProgressStep[],
  stepIndex: number,
): ProgressStep | null {
  const step = steps[stepIndex]

  if (step == null) {
    return null
  }

  return step
}

function isHorizontalLayout(layout: ProgressStepsLayout): boolean {
  if (layout == 'horizontal') {
    return true
  }

  return layout == 'horizontalIcons'
}

function readMarkerLabel(marker: MarkerLabelFields): string | null {
  if (marker.layout == 'horizontalIcons') {
    return marker.step.mark
  }

  if (marker.status == 'complete') {
    return null
  }

  const firstDisplayedNumber = 1
  const stepNumber = marker.stepIndex + firstDisplayedNumber

  return String(stepNumber)
}

function pickMarkerLook(
  status: ProgressStepStatus,
  styles: Styles,
): MarkerLook {
  switch (status) {
    case 'current':
      return styles.markerCurrent

    case 'complete':
      return styles.markerComplete

    case 'upcoming':
      return styles.markerUpcoming
  }
}

function pickMarkerTextLook(
  status: ProgressStepStatus,
  styles: Styles,
): MarkerTextLook {
  switch (status) {
    case 'current':
      return styles.markerTextFilled

    case 'complete':
      return styles.markerTextFilled

    case 'upcoming':
      return styles.markerTextUpcoming
  }
}

function pickTitleLook(status: ProgressStepStatus, styles: Styles): TitleLook {
  switch (status) {
    case 'current':
      return styles.titleCurrent

    case 'complete':
      return styles.titleComplete

    case 'upcoming':
      return styles.titleUpcoming
  }
}

function pickConnectorLook(
  status: ProgressStepStatus,
  styles: Styles,
): ConnectorLook {
  switch (status) {
    case 'complete':
      return styles.connectorComplete

    case 'current':
      return styles.connectorWaiting

    case 'upcoming':
      return styles.connectorWaiting
  }
}

function pickStepFrame(
  layout: ProgressStepsLayout,
  styles: Styles,
): StepFrameLook {
  if (isHorizontalLayout(layout)) {
    return styles.horizontalStep
  }

  if (layout == 'vertical') {
    return styles.verticalStep
  }

  return styles.minimalStep
}

function pickTrackLook(layout: ProgressStepsLayout, styles: Styles): TrackLook {
  if (isHorizontalLayout(layout)) {
    return styles.horizontalTrack
  }

  return styles.verticalTrack
}

prepareStyles(createStyles)

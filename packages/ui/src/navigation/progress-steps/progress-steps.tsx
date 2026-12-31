import { StyleSheet, View } from 'react-native'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { CheckMark } from '../../icons/check-mark'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import {
  isHorizontalLayout,
  type ProgressStep,
  ProgressStepButton,
  type ProgressStepStatus,
  type ProgressStepsLayout,
  type ProgressStepsProps,
  readEarlierStatus,
  readMarkerLabel,
  readStepStatus,
  type StepPlace,
  useCurrentStep,
} from './parts'

export type {
  ProgressStep,
  ProgressStepsLayout,
} from './parts'

export function ProgressSteps(settings: ProgressStepsProps) {
  const { layout = 'horizontal', steps, style, entrance } = settings
  const styles = useStyles(createStyles)
  const { lead, currentIndex, currentStep, chooseStep } =
    useCurrentStep(settings)

  return (
    // One box carries the look and the given style, so margins apply once.
    <Entrance preset={entrance} style={[styles.frame, style]}>
      {currentStep != null && (
        <Text style={styles.readout}>{`${lead} ${currentStep.name}`}</Text>
      )}

      <View style={pickTrackLook(layout, styles)}>
        {steps.map(function showStep(step, stepIndex) {
          return (
            <Step
              key={step.id}
              onChoose={chooseStep}
              place={{
                currentIndex,
                layout,
                stepCount: steps.length,
                stepIndex,
              }}
              step={step}
            />
          )
        })}
      </View>
    </Entrance>
  )
}

interface StepProps {
  onChoose: (stepId: string) => void
  place: StepPlace
  step: ProgressStep
}

function Step({ onChoose, place, step }: StepProps) {
  const styles = useStyles(createStyles)
  const status = readStepStatus(place.stepIndex, place.currentIndex)
  const isReached = place.layout == 'verticalMinimal' && status != 'upcoming'

  return (
    <ProgressStepButton
      name={step.name}
      isCurrent={status == 'current'}
      style={[
        pickStepFrame(place.layout, styles),
        isReached && styles.minimalStepReached,
      ]}
      pressedStyle={styles.stepPressed}
      onPress={function chooseThisStep() {
        onChoose(step.id)
      }}
    >
      <StepFace place={place} status={status} step={step} />
    </ProgressStepButton>
  )
}

interface StepFaceProps {
  place: StepPlace
  status: ProgressStepStatus
  step: ProgressStep
}

function StepFace({ place, status, step }: StepFaceProps) {
  const styles = useStyles(createStyles)

  if (isHorizontalLayout(place.layout)) {
    return <HorizontalFace place={place} status={status} step={step} />
  }

  if (place.layout == 'vertical') {
    return <VerticalFace place={place} status={status} step={step} />
  }

  return (
    <Text style={[styles.title, pickTitleLook(status, styles)]}>
      {step.name}
    </Text>
  )
}

// The marker between its two lines, and the name under it.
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

      <Text
        style={[
          styles.title,
          styles.titleCentered,
          pickTitleLook(status, styles),
        ]}
      >
        {step.name}
      </Text>
    </>
  )
}

// The marker with a line down to the next one, and the words beside them.
function VerticalFace({ place, status, step }: StepFaceProps) {
  const styles = useStyles(createStyles)
  const lastIndex = place.stepCount - 1
  const markerLabel = readMarkerLabel({
    layout: place.layout,
    status,
    step,
    stepIndex: place.stepIndex,
  })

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
        <Text
          style={[
            styles.title,
            styles.titleBesideMarker,
            pickTitleLook(status, styles),
          ]}
        >
          {step.name}
        </Text>
        {step.description != null && (
          <Text style={styles.supporting}>{step.description}</Text>
        )}
      </View>
    </>
  )
}

interface StepMarkerProps {
  label: string | null
  status: ProgressStepStatus
}

function StepMarker({ label, status }: StepMarkerProps) {
  const styles = useStyles(createStyles)
  const markerLook = pickMarkerLook(status, styles)

  if (label == null) {
    return (
      <View style={[styles.marker, markerLook, styles.markerCheck]}>
        <CheckMark />
      </View>
    )
  }

  return (
    <View style={[styles.marker, markerLook]}>
      <Text style={[styles.markerText, pickMarkerTextLook(status, styles)]}>
        {label}
      </Text>
    </View>
  )
}

interface ConnectorProps {
  isHidden: boolean
  status: ProgressStepStatus
}

function HorizontalConnector({ isHidden, status }: ConnectorProps) {
  const styles = useStyles(createStyles)

  if (isHidden) {
    return <View style={styles.connectorSpacer} />
  }

  return (
    <View
      style={[styles.horizontalConnector, pickConnectorLook(status, styles)]}
    />
  )
}

function VerticalConnector({ isHidden, status }: ConnectorProps) {
  const styles = useStyles(createStyles)

  if (isHidden) {
    return null
  }

  return (
    <View
      style={[styles.verticalConnector, pickConnectorLook(status, styles)]}
    />
  )
}

const PROGRESS_TITLE_SIZE = 15
const CONNECTOR_THICKNESS = 2
const MARKER_BORDER_WIDTH = 2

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
      borderWidth: MARKER_BORDER_WIDTH,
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
      height: CONNECTOR_THICKNESS,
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
      width: CONNECTOR_THICKNESS,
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

function pickMarkerLook(status: ProgressStepStatus, styles: Styles) {
  switch (status) {
    case 'current':
      return styles.markerCurrent

    case 'complete':
      return styles.markerComplete

    case 'upcoming':
      return styles.markerUpcoming
  }
}

function pickMarkerTextLook(status: ProgressStepStatus, styles: Styles) {
  if (status == 'upcoming') {
    return styles.markerTextUpcoming
  }

  return styles.markerTextFilled
}

function pickTitleLook(status: ProgressStepStatus, styles: Styles) {
  switch (status) {
    case 'current':
      return styles.titleCurrent

    case 'complete':
      return styles.titleComplete

    case 'upcoming':
      return styles.titleUpcoming
  }
}

function pickConnectorLook(status: ProgressStepStatus, styles: Styles) {
  if (status == 'complete') {
    return styles.connectorComplete
  }

  return styles.connectorWaiting
}

function pickStepFrame(layout: ProgressStepsLayout, styles: Styles) {
  if (isHorizontalLayout(layout)) {
    return styles.horizontalStep
  }

  if (layout == 'vertical') {
    return styles.verticalStep
  }

  return styles.minimalStep
}

function pickTrackLook(layout: ProgressStepsLayout, styles: Styles) {
  if (isHorizontalLayout(layout)) {
    return styles.horizontalTrack
  }

  return styles.verticalTrack
}

prepareStyles(createStyles)

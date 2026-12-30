import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

export type TimelineStatus = 'done' | 'current' | 'upcoming'

export interface TimelineMoment {
  id: string
  title: string
  detail: string
  whenLabel: string
  status: TimelineStatus
}

interface TimelineProps {
  moments: readonly TimelineMoment[]
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TimelinePointProps {
  status: TimelineStatus
}

interface TimelineConnectorProps {
  isConnectorShown: boolean
  status: TimelineStatus
}

interface TimelineMomentFaceProps {
  isConnectorShown: boolean
  moment: TimelineMoment
}

const haloSide = 18
const haloRadius = 9
const pointSide = 10
const pointRadius = 5
const pointBorderWidth = 2
const connectorThickness = 2
const connectorInset = 8

export function isTimelineConnectorFilled(status: TimelineStatus): boolean {
  if (status == 'done') {
    return true
  }

  return false
}

function hasTimelineConnector(
  momentIndex: number,
  momentCount: number,
): boolean {
  const lastIndex = momentCount - 1

  if (momentIndex == lastIndex) {
    return false
  }

  return true
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      maxWidth: design.dialogMaxWidth,
    },
    moment: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: design.actionGap,
    },
    rail: {
      width: haloSide,
      alignItems: 'center',
      position: 'relative',
    },
    pointSlot: {
      width: haloSide,
      height: haloSide,
      borderRadius: haloRadius,
      borderWidth: pointBorderWidth,
      borderColor: design.transparent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pointSlotCurrent: {
      borderColor: design.primary,
    },
    pointFilled: {
      width: pointSide,
      height: pointSide,
      borderRadius: pointRadius,
      backgroundColor: design.primary,
    },
    pointUpcoming: {
      width: pointSide,
      height: pointSide,
      borderRadius: pointRadius,
      borderWidth: pointBorderWidth,
      backgroundColor: design.transparent,
      borderColor: design.mutedForeground,
    },
    connector: {
      position: 'absolute',
      top: haloRadius,
      bottom: 0,
      left: connectorInset,
      width: connectorThickness,
    },
    connectorFilled: {
      backgroundColor: design.primary,
    },
    connectorQuiet: {
      backgroundColor: design.border,
    },
    words: {
      flex: 1,
      gap: design.captionGap,
      paddingBottom: design.dialogGap,
    },
    wordsLast: {
      flex: 1,
      gap: design.captionGap,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.actionGap,
    },
    title: {
      flexShrink: 1,
      fontSize: design.labelSize,
    },
    titleDone: {
      color: design.foreground,
      fontWeight: '500',
    },
    titleCurrent: {
      color: design.foreground,
      fontWeight: '600',
    },
    titleUpcoming: {
      color: design.mutedForeground,
      fontWeight: '500',
    },
    whenLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    detail: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickPointLook(status: TimelineStatus, styles: Styles) {
  if (status == 'upcoming') {
    return styles.pointUpcoming
  }

  return styles.pointFilled
}

function pickTitleLook(status: TimelineStatus, styles: Styles) {
  switch (status) {
    case 'done':
      return styles.titleDone

    case 'current':
      return styles.titleCurrent

    case 'upcoming':
      return styles.titleUpcoming
  }
}

function pickWordsLook(isConnectorShown: boolean, styles: Styles) {
  if (isConnectorShown) {
    return styles.words
  }

  return styles.wordsLast
}

function TimelinePoint({ status }: TimelinePointProps) {
  const styles = useStyles(createStyles)
  const pointLook = pickPointLook(status, styles)

  if (status == 'current') {
    return (
      <View style={[styles.pointSlot, styles.pointSlotCurrent]}>
        <View style={pointLook} />
      </View>
    )
  }

  return (
    <View style={styles.pointSlot}>
      <View style={pointLook} />
    </View>
  )
}

function TimelineConnector({
  isConnectorShown,
  status,
}: TimelineConnectorProps) {
  const styles = useStyles(createStyles)

  if (isConnectorShown == false) {
    return null
  }

  if (isTimelineConnectorFilled(status)) {
    return <View style={[styles.connector, styles.connectorFilled]} />
  }

  return <View style={[styles.connector, styles.connectorQuiet]} />
}

function TimelineMomentFace({
  isConnectorShown,
  moment,
}: TimelineMomentFaceProps) {
  const styles = useStyles(createStyles)
  const titleLook = pickTitleLook(moment.status, styles)
  const wordsLook = pickWordsLook(isConnectorShown, styles)

  return (
    <View style={styles.moment}>
      <View style={styles.rail}>
        <TimelineConnector
          isConnectorShown={isConnectorShown}
          status={moment.status}
        />
        <TimelinePoint status={moment.status} />
      </View>

      <View style={wordsLook}>
        <View style={styles.heading}>
          <Text style={[styles.title, titleLook]}>{moment.title}</Text>
          <Text style={styles.whenLabel}>{moment.whenLabel}</Text>
        </View>

        <Text style={styles.detail}>{moment.detail}</Text>
      </View>
    </View>
  )
}

export function Timeline({ moments, style, entrance }: TimelineProps) {
  const styles = useStyles(createStyles)
  const momentCount = moments.length

  function showTimelineMoment(moment: TimelineMoment, momentIndex: number) {
    return (
      <TimelineMomentFace
        key={moment.id}
        isConnectorShown={hasTimelineConnector(momentIndex, momentCount)}
        moment={moment}
      />
    )
  }

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <View style={styles.frame}>{moments.map(showTimelineMoment)}</View>
    </Entrance>
  )
}

prepareStyles(createStyles)

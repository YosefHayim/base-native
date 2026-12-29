import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'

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
  const isLastMoment = momentIndex == lastIndex

  if (isLastMoment) {
    return false
  }

  return true
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickPointLook(status: TimelineStatus, looks: Looks) {
  const isUpcoming = status == 'upcoming'

  if (isUpcoming) {
    return looks.pointUpcoming
  }

  return looks.pointFilled
}

function pickTitleLook(status: TimelineStatus, looks: Looks) {
  switch (status) {
    case 'done':
      return looks.titleDone

    case 'current':
      return looks.titleCurrent

    case 'upcoming':
      return looks.titleUpcoming
  }
}

function pickWordsLook(isConnectorShown: boolean, looks: Looks) {
  if (isConnectorShown) {
    return looks.words
  }

  return looks.wordsLast
}

function TimelinePoint({ status }: TimelinePointProps) {
  const looks = useLooks(describeLooks)
  const pointLook = pickPointLook(status, looks)
  const isCurrent = status == 'current'

  if (isCurrent) {
    return (
      <View style={[looks.pointSlot, looks.pointSlotCurrent]}>
        <View style={pointLook} />
      </View>
    )
  }

  return (
    <View style={looks.pointSlot}>
      <View style={pointLook} />
    </View>
  )
}

function TimelineConnector({
  isConnectorShown,
  status,
}: TimelineConnectorProps) {
  const looks = useLooks(describeLooks)
  const isConnectorHidden = isConnectorShown == false

  if (isConnectorHidden) {
    return null
  }

  const isFilled = isTimelineConnectorFilled(status)

  if (isFilled) {
    return <View style={[looks.connector, looks.connectorFilled]} />
  }

  return <View style={[looks.connector, looks.connectorQuiet]} />
}

function TimelineMomentFace({
  isConnectorShown,
  moment,
}: TimelineMomentFaceProps) {
  const looks = useLooks(describeLooks)
  const titleLook = pickTitleLook(moment.status, looks)
  const wordsLook = pickWordsLook(isConnectorShown, looks)

  return (
    <View style={looks.moment}>
      <View style={looks.rail}>
        <TimelineConnector
          isConnectorShown={isConnectorShown}
          status={moment.status}
        />
        <TimelinePoint status={moment.status} />
      </View>

      <View style={wordsLook}>
        <View style={looks.heading}>
          <Text style={[looks.title, titleLook]}>{moment.title}</Text>
          <Text style={looks.whenLabel}>{moment.whenLabel}</Text>
        </View>

        <Text style={looks.detail}>{moment.detail}</Text>
      </View>
    </View>
  )
}

export function Timeline({ moments, style, entrance }: TimelineProps) {
  const looks = useLooks(describeLooks)
  const momentCount = moments.length

  function showTimelineMoment(moment: TimelineMoment, momentIndex: number) {
    const isConnectorShown = hasTimelineConnector(momentIndex, momentCount)

    return (
      <TimelineMomentFace
        key={moment.id}
        isConnectorShown={isConnectorShown}
        moment={moment}
      />
    )
  }

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <View style={looks.frame}>{moments.map(showTimelineMoment)}</View>
    </Entrance>
  )
}

prepareLooks(describeLooks)

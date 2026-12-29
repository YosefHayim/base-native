import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import {
  type ApprovalChange,
  type ApprovalLabels,
  type ApprovalValue,
  describeChange,
  isNewValueInForce,
  RAIL_GAP,
  RAIL_WIDTH,
  readLinePart,
  readTickPart,
} from './approval-card-rules'

interface HoldPlace {
  place: number
  changeCount: number
  progress: Animated.Value
}

interface HoldLineProps extends HoldPlace {
  color: string
}

interface ChangeRowProps extends HoldLineProps {
  change: ApprovalChange
  value: ApprovalValue
  labels: ApprovalLabels
  markColor: string
}

interface ChangeWordsProps {
  words: string
  isInForce: boolean
}

export function ChangeRow({
  change,
  value,
  labels,
  place,
  changeCount,
  progress,
  color,
  markColor,
}: ChangeRowProps) {
  const looks = useLooks(describeLooks)
  const isLast = place == changeCount - 1
  const isNewInForce = isNewValueInForce(value)

  return (
    <View style={looks.row}>
      <View style={looks.rail}>
        <View style={looks.circle}>
          <Animated.View
            style={[
              looks.tick,
              { backgroundColor: color },
              describeTick({ place, changeCount, progress }),
            ]}
          >
            <Svg height={12} viewBox="0 0 12 12" width={12}>
              <Path
                d="M2.8 6.3 5 8.5 9.2 3.8"
                fill="none"
                stroke={markColor}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.75}
              />
            </Svg>
          </Animated.View>
        </View>

        {isLast == false && (
          <HoldLine
            changeCount={changeCount}
            color={color}
            place={place + 1}
            progress={progress}
          />
        )}
      </View>

      <View style={[looks.change, isLast && looks.lastChange]}>
        <View aria-hidden={true}>
          <Text style={looks.label}>{change.label}</Text>
          {change.before != null && (
            <ChangeWords
              isInForce={isNewInForce == false}
              words={change.before}
            />
          )}
          {change.after != null && (
            <ChangeWords isInForce={isNewInForce} words={change.after} />
          )}
        </View>

        {/* Crossed-out words sound like any others, so a screen reader gets a
            sentence of its own, in the same place. */}
        <Text style={looks.heardSentence}>
          {describeChange(change, labels)}
        </Text>
      </View>
    </View>
  )
}

function ChangeWords({ words, isInForce }: ChangeWordsProps) {
  const looks = useLooks(describeLooks)

  return (
    <Text style={[looks.words, isInForce == false && looks.crossedOut]}>
      {words}
    </Text>
  )
}

// The line that leads to a change. It fills from the top while you hold.
export function HoldLine({
  place,
  changeCount,
  progress,
  color,
}: HoldLineProps) {
  const looks = useLooks(describeLooks)
  const { start, end } = readLinePart(place, changeCount)

  const scaleY = progress.interpolate({
    inputRange: [start, end],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  return (
    <View style={looks.line}>
      <Animated.View
        style={[
          looks.lineInk,
          { backgroundColor: color, transform: [{ scaleY }] },
        ]}
      />
    </View>
  )
}

const CIRCLE_SIDE = 18
const LINE_WIDTH = 2

function describeTick({ place, changeCount, progress }: HoldPlace) {
  const { start, end } = readTickPart(place, changeCount)
  const overshoot = start + (end - start) * 0.6

  const opacity = progress.interpolate({
    inputRange: [start, overshoot],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  const scale = progress.interpolate({
    inputRange: [start, overshoot, end],
    outputRange: [0.4, 1.16, 1],
    extrapolate: 'clamp',
  })

  return { opacity, transform: [{ scale }] }
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: RAIL_GAP,
    },
    rail: {
      width: RAIL_WIDTH,
      alignItems: 'center',
    },
    line: {
      flex: 1,
      width: LINE_WIDTH,
      marginVertical: 4,
      overflow: 'hidden',
      borderRadius: LINE_WIDTH / 2,
      backgroundColor: design.border,
    },
    lineInk: {
      flex: 1,
      transformOrigin: 'top',
    },
    circle: {
      width: CIRCLE_SIDE,
      height: CIRCLE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.emptyControl,
      borderRadius: CIRCLE_SIDE / 2,
    },
    tick: {
      width: CIRCLE_SIDE,
      height: CIRCLE_SIDE,
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: CIRCLE_SIDE / 2,
    },
    change: {
      flex: 1,
      paddingBottom: 20,
    },
    lastChange: {
      paddingBottom: 0,
    },
    label: {
      marginBottom: 2,
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: CIRCLE_SIDE,
    },
    words: {
      color: design.foreground,
      fontSize: design.labelSize + 1,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      lineHeight: design.labelSize + 8,
    },
    crossedOut: {
      color: design.mutedForeground,
      fontWeight: '400',
      textDecorationLine: 'line-through',
    },
    heardSentence: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
      color: design.transparent,
      pointerEvents: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)

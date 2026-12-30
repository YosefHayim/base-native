import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { scrollsUpAndDown } from '../device/web-touches'
import { Text } from '../words-and-labels/text'
import type { TideTurn } from './tide-chart-heights'
import {
  pickSkyInk,
  placeTime,
  type TideChartProps,
  type TideChartState,
  TideSky,
  TurnPress,
  useTideChart,
  writeShownTime,
} from './tide-chart-parts'
import { DAY_MARGIN, STAFF_ROOM } from './tide-chart-scene'

export type { TideReading, TideTurnKind } from './tide-chart-heights'
export type { TideChartSize } from './tide-chart-parts'
export type { TideChartWords } from './tide-chart-words'

const TIME_WIDTH = 72

// How high the picture is, and where high and low water stand in it.
const SCENE_SIZES = {
  sm: { height: 160, highLine: 62, lowLine: 142 },
  md: { height: 220, highLine: 70, lowLine: 198 },
  lg: { height: 290, highLine: 80, lowLine: 262 },
}

export function TideChart(settings: TideChartProps) {
  const { size = 'md', sunrise, sunset, style } = settings
  const styles = useStyles(createStyles)
  const tide = useTideChart(settings)
  const sceneSize = SCENE_SIZES[size]

  if (tide.hasTides == false) {
    return (
      <View style={[styles.root, style]}>
        <View style={[styles.nothing, { height: sceneSize.height }]}>
          <Text style={styles.nothingWords}>{tide.words.noTides}</Text>
        </View>
        <View style={styles.moment}>
          <Text style={styles.height}>–</Text>
        </View>
      </View>
    )
  }

  return (
    <View style={[styles.root, style]} {...tide.frameTouches}>
      <TideSky
        sceneSize={sceneSize}
        style={styles.sky}
        sunrise={sunrise}
        sunset={sunset}
        tide={tide}
      >
        <View style={styles.times}>
          <View style={[styles.time, placeTime(tide, TIME_WIDTH)]}>
            <Text
              numberOfLines={1}
              style={[
                styles.timeWords,
                { color: pickSkyInk(tide, sunrise, sunset) },
              ]}
            >
              {writeShownTime(tide)}
            </Text>
          </View>
        </View>
      </TideSky>

      <View aria-hidden style={styles.moment}>
        <Text style={styles.height}>{tide.writtenHeight}</Text>
        <Text style={styles.status}>{tide.statusWords}</Text>
      </View>

      {tide.turns.length > 0 && (
        <View style={styles.turns}>
          {tide.turns.map(function showTurn(turn) {
            return <TurnButton key={turn.minute} tide={tide} turn={turn} />
          })}
        </View>
      )}
    </View>
  )
}

// One high or low tide of the day. A press takes the water there.
function TurnButton({ tide, turn }: { tide: TideChartState; turn: TideTurn }) {
  const styles = useStyles(createStyles)
  const isChosen = turn.minute == tide.minute

  return (
    <TurnPress
      style={[styles.turn, isChosen && styles.chosenTurn]}
      tide={tide}
      turn={turn}
    >
      <Text style={styles.turnName}>{tide.nameTurn(turn)}</Text>
      <Text style={styles.turnTime}>{tide.formatTime(turn.minute)}</Text>
      <Text style={styles.turnName}>{tide.formatHeight(turn.height)}</Text>
    </TurnPress>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      width: '100%',
      gap: 12,
    },
    sky: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    nothing: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    nothingWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    times: {
      position: 'absolute',
      top: 12,
      start: DAY_MARGIN,
      end: DAY_MARGIN + STAFF_ROOM,
      pointerEvents: 'none',
    },
    time: {
      position: 'absolute',
      width: TIME_WIDTH,
      alignItems: 'center',
    },
    timeWords: {
      fontSize: 13,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    moment: {
      minHeight: 56,
    },
    height: {
      color: design.foreground,
      fontSize: 28,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.6,
      lineHeight: 34,
    },
    status: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    turns: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    turn: {
      flexGrow: 1,
      flexBasis: 62,
      minHeight: 44,
      gap: 1,
      paddingVertical: 8,
      paddingHorizontal: 6,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    chosenTurn: {
      borderColor: design.chosenControl,
    },
    turnName: {
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    turnTime: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 19,
    },
  })

  return styles
}

prepareStyles(createStyles)

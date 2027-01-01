import { Platform, StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { keepLeftOnTheLeft } from '../../device/left-stays-left'
import { neverScrolls, scrollsUpAndDown } from '../../device/web-touches'
import { Text } from '../../words-and-labels/text/text'
import { type SeatMapProps, useSeatMap, ZoomButton } from './parts'
import { NAME_WIDTH, SEAT_SIDE, type SeatPlan } from './rules'
import { SeatButton, SeatMark } from './seat'

export type {
  Seat,
  SeatKind,
  SeatMapLayout,
  SeatRow,
  SeatState,
} from './rules'

interface OverviewProps {
  plan: SeatPlan
  chosenIds: readonly string[]
  shift: { left: number; top: number }
  windowSize: { width: number; height: number }
  scale: number
}

const CLOSE_ZOOM = 1.9

// Seats grow a little in a wide window, and no further.
const LARGEST_FIT = 1.15
const OVERVIEW_WIDTH = 84
const STAGE_HEIGHT = 34

export function SeatMap(settings: SeatMapProps) {
  const room = useSeatMap(settings, {
    closeZoom: CLOSE_ZOOM,
    largestFit: LARGEST_FIT,
  })
  const styles = useStyles(createStyles)
  const { words, plan, scale, isZoomed, planPlace } = room

  // The page still scrolls under one finger until the room is closer. Two
  // fingers always belong to the room, not to the browser.
  function pickTouchStyle() {
    if (Platform.OS != 'web') {
      return styles.unscaled
    }

    if (isZoomed) {
      return styles.grabbable
    }

    return styles.scrollable
  }

  return (
    <View style={[styles.frame, settings.style]}>
      <Stage label={words.stage} />

      <View
        // A seating plan is a picture of a room, so it is never mirrored.
        dir="ltr"
        style={[
          styles.window,
          room.windowPlace,
          pickTouchStyle(),
          keepLeftOnTheLeft(),
        ]}
        {...room.windowTouches}
      >
        {room.isMeasured && (
          <View style={[styles.plan, planPlace]}>
            {plan.rowNames.map(function showRowName(rowName) {
              const top = rowName.startTop * scale
              const height = SEAT_SIDE * scale
              const width = NAME_WIDTH * scale

              return (
                <View aria-hidden={true} key={rowName.id}>
                  <Text
                    style={[
                      styles.rowName,
                      styles.firstName,
                      { top, width, lineHeight: height },
                    ]}
                  >
                    {rowName.label}
                  </Text>
                  <Text
                    style={[
                      styles.rowName,
                      {
                        left: planPlace.width - width,
                        top,
                        width,
                        lineHeight: height,
                      },
                    ]}
                  >
                    {rowName.label}
                  </Text>
                </View>
              )
            })}

            {plan.seats.map(function showSeat(placed) {
              return (
                <SeatButton key={placed.seat.id} {...room.readSeat(placed)} />
              )
            })}
          </View>
        )}

        {isZoomed && <EdgeFade />}
      </View>

      <Text accessibilityLiveRegion="polite" style={styles.notice}>
        {room.notice}
      </Text>

      <View style={styles.foot}>
        <View style={styles.legend}>
          {room.legend.map(function showLegendEntry(entry) {
            return (
              <View key={entry.words} style={styles.legendEntry}>
                <SeatMark kind={entry.kind} look={entry.look} side={18} />
                <Text style={styles.legendWords}>{entry.words}</Text>
              </View>
            )
          })}
        </View>

        <View style={styles.closeness}>
          {isZoomed && (
            <Overview
              chosenIds={room.chosenIds}
              plan={plan}
              scale={scale}
              shift={room.shift}
              windowSize={room.windowSize}
            />
          )}

          <ZoomButton onPress={room.toggleZoom} style={styles.zoom}>
            <Svg height={14} viewBox="0 0 14 14" width={14}>
              <Path
                d={pickZoomSign(isZoomed)}
                stroke={styles.zoomWords.color}
                strokeLinecap="round"
                strokeWidth={1.5}
              />
            </Svg>
            <Text style={styles.zoomWords}>{room.zoomLabel}</Text>
          </ZoomButton>
        </View>
      </View>
    </View>
  )
}

function Stage({ label }: { label: string }) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <View style={styles.stage}>
      <Svg
        height={STAGE_HEIGHT}
        preserveAspectRatio="none"
        viewBox="0 0 300 34"
        width="100%"
      >
        <Defs>
          <LinearGradient id="seatMapLight" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={design.primary} stopOpacity={0.16} />
            <Stop offset="1" stopColor={design.primary} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d="M40 12Q150 -2 260 12L290 34H10Z" fill="url(#seatMapLight)" />
        <Path
          d="M40 12Q150 -2 260 12"
          fill="none"
          stroke={design.primary}
          strokeLinecap="round"
          strokeWidth={3}
        />
      </Svg>
      <Text style={styles.stageWords}>{label}</Text>
    </View>
  )
}

// Lets the seats sink into the card at the edges instead of being cut hard.
function EdgeFade() {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const edges = [
    { id: 'seatMapStart', style: styles.fadeStart, from: [0, 0], to: [1, 0] },
    { id: 'seatMapEnd', style: styles.fadeEnd, from: [1, 0], to: [0, 0] },
    { id: 'seatMapTop', style: styles.fadeTop, from: [0, 0], to: [0, 1] },
    { id: 'seatMapBottom', style: styles.fadeBottom, from: [0, 1], to: [0, 0] },
  ]

  return edges.map(function showEdge(edge) {
    return (
      <View key={edge.id} pointerEvents="none" style={edge.style}>
        <Svg height="100%" width="100%">
          <Defs>
            <LinearGradient
              id={edge.id}
              x1={edge.from[0]}
              x2={edge.to[0]}
              y1={edge.from[1]}
              y2={edge.to[1]}
            >
              <Stop offset="0" stopColor={design.card} stopOpacity={1} />
              <Stop offset="1" stopColor={design.card} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect fill={`url(#${edge.id})`} height="100%" width="100%" />
        </Svg>
      </View>
    )
  })
}

// A small picture of the whole room with a frame around the part in view.
function Overview({
  plan,
  chosenIds,
  shift,
  windowSize,
  scale,
}: OverviewProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const height = (OVERVIEW_WIDTH * plan.height) / plan.width

  return (
    <View aria-hidden={true} pointerEvents="none" style={styles.overview}>
      <Svg
        height={height}
        viewBox={`0 0 ${plan.width} ${plan.height}`}
        width={OVERVIEW_WIDTH}
      >
        {plan.seats.map(function showDot(placed) {
          let fill = design.mutedForeground

          if (placed.seat.state == 'taken') {
            fill = design.switchTrack
          }

          if (chosenIds.includes(placed.seat.id)) {
            fill = design.primary
          }

          return (
            <Rect
              fill={fill}
              height={18}
              key={placed.seat.id}
              rx={6}
              width={20}
              x={placed.left + 3}
              y={placed.top + 4}
            />
          )
        })}
        <Rect
          fill="none"
          height={windowSize.height / scale}
          rx={10}
          stroke={design.primary}
          strokeWidth={6}
          width={windowSize.width / scale}
          x={-shift.left / scale}
          y={-shift.top / scale}
        />
      </Svg>
    </View>
  )
}

function pickZoomSign(isZoomed: boolean) {
  if (isZoomed) {
    return 'M2 7h10'
  }

  return 'M2 7h10M7 2v10'
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      gap: 8,
    },
    stage: {
      alignItems: 'center',
    },
    stageWords: {
      marginTop: -18,
      color: design.mutedForeground,
      fontSize: 11,
      fontWeight: '600',
      letterSpacing: 3,
      textTransform: 'uppercase',
    },
    window: {
      overflow: 'hidden',
    },
    unscaled: {},
    scrollable: {
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    grabbable: {
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    fadeStart: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      width: 24,
    },
    fadeEnd: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      right: 0,
      width: 24,
    },
    fadeTop: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 24,
    },
    fadeBottom: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 24,
    },
    closeness: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },
    plan: {
      position: 'absolute',
    },
    rowName: {
      position: 'absolute',
      color: design.mutedForeground,
      fontSize: 11,
      fontWeight: '600',
      textAlign: 'center',
    },
    firstName: {
      left: 0,
    },
    overview: {
      padding: 4,
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.card,
    },
    notice: {
      minHeight: 16,
      color: design.foreground,
      fontSize: 12,
      textAlign: 'center',
    },
    foot: {
      gap: 10,
    },
    legend: {
      justifyContent: 'center',
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 12,
      rowGap: 6,
    },
    legendEntry: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    legendWords: {
      color: design.mutedForeground,
      fontSize: 12,
    },
    zoom: {
      minHeight: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      borderColor: design.border,
    },
    zoomWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)

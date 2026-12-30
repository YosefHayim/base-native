import { StyleSheet, View } from 'react-native'
import { Circle, Line, Rect } from 'react-native-svg'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { type GoalBarProps, GoalBarRoot } from './goal-bar-parts'

export type { Goal } from './goal-bar-measures'
export type { GoalBarWords } from './goal-bar-words'

const CAPTION_HEIGHT = 18
const BAR_HEIGHT = 12
const ROW_HEIGHT = 56
const SINGLE_ROW_HEIGHT = 44
const GOAL_LINE_REACH = 4
const GOAL_LINE_WIDTH = 2
const EARLIER_RADIUS = 3.5
const PLOT_SIDE_PAD = 4
const TRACK_STRENGTH = 0.2
const EMPTY_HEIGHT = 120
// How far before the end a bar that is too long shows its cut.
const CUT_DISTANCE = 12
// The plate behind the row that is read reaches a little past its words.
const PLATE_MARGIN = 8

export function GoalBar(settings: GoalBarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <GoalBarRoot
      {...settings}
      look={{
        box: [styles.box, settings.style],
        empty: styles.empty,
        emptyWords: styles.emptyWords,
        frame: styles.frame,
        goalSign: styles.goalSign,
        earlierSign: styles.earlierSign,
        plate: styles.plate,
        drawing: styles.drawing,
        mirrored: styles.mirrored,
        captionRow: styles.captionRow,
      }}
      measures={{
        captionHeight: CAPTION_HEIGHT,
        barHeight: BAR_HEIGHT,
        rowHeight: ROW_HEIGHT,
        singleRowHeight: SINGLE_ROW_HEIGHT,
        sidePad: PLOT_SIDE_PAD,
        cutDistance: CUT_DISTANCE,
      }}
      renderCaption={function showCaption(name, share) {
        return (
          <View style={styles.caption}>
            <Text numberOfLines={1} style={styles.name}>
              {name}
            </Text>
            <Text style={styles.share}>{share}</Text>
          </View>
        )
      }}
      renderRow={function drawRow(row, color) {
        return (
          <>
            {/* The track, up to the goal. */}
            <Rect
              fill={design.mutedForeground}
              fillOpacity={TRACK_STRENGTH}
              height={BAR_HEIGHT}
              width={row.trackWidth}
              x={row.trackX}
              y={row.top}
            />
            {/* The bar of what there is now. */}
            <Rect
              fill={color}
              height={BAR_HEIGHT}
              width={row.barWidth}
              x={row.barX}
              y={row.top}
            />

            {row.isCut && (
              <Line
                stroke={design.background}
                strokeWidth={3}
                x1={row.cutX - 3}
                x2={row.cutX + 3}
                y1={row.top + BAR_HEIGHT + 1}
                y2={row.top - 1}
              />
            )}

            {/* The line of the goal, with a gap around it. */}
            {row.hasGoal && (
              <>
                <Rect
                  fill={design.background}
                  height={BAR_HEIGHT}
                  width={GOAL_LINE_WIDTH + 4}
                  x={row.goalX - GOAL_LINE_WIDTH / 2 - 2}
                  y={row.top}
                />
                <Rect
                  fill={design.foreground}
                  height={BAR_HEIGHT + GOAL_LINE_REACH * 2}
                  width={GOAL_LINE_WIDTH}
                  x={row.goalX - GOAL_LINE_WIDTH / 2}
                  y={row.top - GOAL_LINE_REACH}
                />
              </>
            )}

            {/* The dot of the earlier number. */}
            {row.earlierX != null && (
              <Circle
                cx={row.earlierX}
                cy={row.middle}
                fill={design.background}
                r={EARLIER_RADIUS}
                stroke={design.mutedForeground}
                strokeWidth={2}
              />
            )}
          </>
        )
      }}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    box: {
      width: '100%',
    },
    empty: {
      minHeight: EMPTY_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    frame: {
      width: '100%',
      gap: design.dialogGap,
      borderRadius: design.radiusMedium,
    },
    goalSign: {
      width: GOAL_LINE_WIDTH,
      height: 12,
      backgroundColor: design.foreground,
    },
    earlierSign: {
      width: 9,
      height: 9,
      borderWidth: 2,
      borderRadius: 4.5,
      borderColor: design.mutedForeground,
    },
    plate: {
      position: 'absolute',
      start: -PLATE_MARGIN,
      end: -PLATE_MARGIN,
      height: ROW_HEIGHT,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    drawing: {
      position: 'absolute',
      top: 0,
      // The bars start on the same line as the words above them.
      start: -PLOT_SIDE_PAD,
      end: -PLOT_SIDE_PAD,
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    captionRow: {
      height: ROW_HEIGHT,
      paddingTop: 7,
    },
    caption: {
      height: CAPTION_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: design.dialogGap,
    },
    name: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    share: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      writingDirection: 'ltr',
    },
  })

  return styles
}

prepareStyles(createStyles)

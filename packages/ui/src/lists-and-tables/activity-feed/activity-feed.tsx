import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { pickAvatarSize } from '../people/avatar'
import { Text } from '../words-and-labels/text'
import {
  ActivityChangeTime,
  ActivityEntryHead,
  ActivityEntryPile,
  ActivityEntryTop,
  ActivityFeedList,
  type ActivityFeedProps,
  ActivityHistory,
  ActivityMoreButton,
  ActivityNewestChange,
} from './activity-feed-parts'
import {
  readHeadHeight,
  readLineHeight,
  readTitleHeight,
} from './activity-feed-pile'
import type { ActivityChange, ActivityItem } from './activity-feed-rules'

export type { ActivityChange, ActivityItem } from './activity-feed-rules'
export type { ActivityFeedWords } from './activity-feed-words'

export function ActivityFeed({ style, ...settings }: ActivityFeedProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  function showEntry(item: ActivityItem, newestChange: ActivityChange) {
    return (
      <>
        <ActivityEntryPile />

        <View style={styles.body}>
          <ActivityEntryTop>
            <ActivityEntryHead
              pressedStyle={styles.pressed}
              style={styles.head}
            >
              <View style={styles.titleLine}>
                <Text style={styles.title}>{item.title}</Text>
                <ChangeTime change={newestChange} />
              </View>

              <ActivityNewestChange change={newestChange}>
                <ChangeLine change={newestChange} />
              </ActivityNewestChange>
            </ActivityEntryHead>

            {item.content != null && (
              <View style={styles.content}>{item.content}</View>
            )}
          </ActivityEntryTop>

          <ActivityHistory
            changeStyle={styles.earlierChange}
            movingStyle={styles.movingHistory}
            renderChange={showEarlierChange}
            style={styles.window}
          />

          <ActivityMoreButton
            chevronColor={design.mutedForeground}
            chevronSize={CHEVRON_SIDE}
            labelStyle={styles.moreLabel}
            newLabelStyle={styles.newLabel}
            pressedStyle={styles.pressed}
            style={styles.more}
          />
        </View>
      </>
    )
  }

  function showEarlierChange(change: ActivityChange) {
    return (
      <>
        <View style={styles.earlierLine}>
          <ChangeLine change={change} />
        </View>
        <ChangeTime change={change} />
      </>
    )
  }

  return (
    <ActivityFeedList
      {...settings}
      entryStyle={styles.entry}
      renderEntry={showEntry}
      style={[styles.feed, style]}
    />
  )
}

// Who did what, and the note under it.
function ChangeLine({ change }: { change: ActivityChange }) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.change}>
      <Text style={styles.sentence}>
        <Text style={styles.personName}>{change.personName}</Text>
        {` ${change.action}`}
      </Text>

      {change.note != null && <Text style={styles.note}>{change.note}</Text>}
    </View>
  )
}

function ChangeTime({ change }: { change: ActivityChange }) {
  const styles = useStyles(createStyles)

  return (
    <ActivityChangeTime
      change={change}
      dotStyle={styles.newDot}
      labelStyle={styles.timeLabel}
      style={styles.time}
    />
  )
}

const CHEVRON_SIDE = 14
const DOT_SIDE = 7
const PRESSED_OPACITY = 0.6

function createStyles(design: Design) {
  const lineHeight = readLineHeight(design)
  const faceSide = pickAvatarSize('md', design)

  const styles = StyleSheet.create({
    feed: {
      width: '100%',
      gap: design.dialogGap + design.actionGap,
    },
    entry: {
      flexDirection: 'row',
      gap: design.dialogGap - design.captionGap / 2,
    },
    body: {
      flex: 1,
      minWidth: 0,
    },
    head: {
      minHeight: readHeadHeight(design),
    },
    pressed: {
      opacity: PRESSED_OPACITY,
    },
    titleLine: {
      flexDirection: 'row',
      gap: design.dialogGap,
    },
    title: {
      flex: 1,
      minWidth: 0,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      lineHeight: readTitleHeight(design),
    },
    change: {
      gap: design.captionGap / 2,
    },
    sentence: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight,
    },
    personName: {
      color: design.foreground,
      fontWeight: '500',
    },
    note: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight,
    },
    content: {
      paddingVertical: design.actionGap,
    },
    time: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: design.captionGap,
      height: lineHeight,
    },
    timeLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
    },
    newDot: {
      width: DOT_SIDE,
      height: DOT_SIDE,
      borderRadius: DOT_SIDE / 2,
      backgroundColor: design.primary,
    },
    window: {
      overflow: 'hidden',
    },
    movingHistory: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
    },
    // The first line of the words stands beside the middle of the face.
    earlierChange: {
      flexDirection: 'row',
      gap: design.dialogGap,
      minHeight: faceSide + design.dialogGap / 2,
      paddingTop: design.dialogGap / 2 + (faceSide - lineHeight) / 2,
    },
    earlierLine: {
      flex: 1,
      minWidth: 0,
    },
    more: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    moreLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    newLabel: {
      color: design.primaryInk,
      fontSize: design.labelSize - 1,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)

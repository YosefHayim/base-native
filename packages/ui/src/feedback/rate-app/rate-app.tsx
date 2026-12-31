import { StyleSheet, useWindowDimensions, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Icon } from '../../icons/icon/icon'
import { Text } from '../../words-and-labels/text/text'
import {
  RateAppBox,
  RateAppProblem,
  type RateAppProps,
  RateAppTitle,
  RateDoorPicture,
  RateDoorPress,
  RateRowEnd,
  RateRowPress,
  type RateWay,
  RateWays,
} from './parts'

export { useRatingMoment } from '../use-rating-moment'
export {
  addGoodMoment,
  type RatingAnswer,
  type RatingHistory,
  type RatingRules,
  readRatingAnswer,
  rememberAsk,
  rememberStoreVisit,
  startRatingHistory,
  usualRatingRules,
  writeAppStoreReviewAddress,
  writeGooglePlayAddress,
} from './rules'

// Put this in settings or help, where people go on their own. Both ways are
// always there, for everybody and equally large. Don't open it by itself as a
// window: Apple turns down apps with their own window that asks for a rating.
// To ask at a good moment, use useRatingMoment and the store's own window.
export function RateApp({ layout = 'doors', ...settings }: RateAppProps) {
  const styles = useStyles(createStyles)
  const { fontScale } = useWindowDimensions()
  const isStacked = fontScale > LARGE_TEXT

  return (
    <RateAppBox {...settings} blockStyle={styles.block}>
      <RateAppTitle style={styles.title} />

      {layout == 'doors' && (
        <View style={[styles.doors, isStacked && styles.stackedDoors]}>
          <RateWays>
            {function showDoor(way) {
              return <Door key={way.door} way={way} isStacked={isStacked} />
            }}
          </RateWays>
        </View>
      )}

      {layout == 'rows' && (
        <View style={styles.rows}>
          <RateWays>
            {function showRow(way, position) {
              return (
                <DoorRow key={way.door} way={way} isFirst={position == 0} />
              )
            }}
          </RateWays>
        </View>
      )}

      <RateAppProblem style={styles.problem} />
    </RateAppBox>
  )
}

interface DoorProps {
  way: RateWay
  isStacked: boolean
}

function Door({ way, isStacked }: DoorProps) {
  const styles = useStyles(createStyles)

  return (
    <RateDoorPress
      way={way}
      style={[styles.door, isStacked && styles.stackedDoor]}
      waitingStyle={styles.waiting}
    >
      <RateDoorPicture way={way} />
      <View style={styles.doorWords}>
        <Text style={styles.label}>{way.label}</Text>
        <Text style={styles.note}>{way.note}</Text>
      </View>
    </RateDoorPress>
  )
}

interface DoorRowProps {
  way: RateWay
  isFirst: boolean
}

function DoorRow({ way, isFirst }: DoorRowProps) {
  const styles = useStyles(createStyles)

  return (
    <RateRowPress
      way={way}
      style={[styles.row, isFirst == false && styles.laterRow]}
      pressedStyle={styles.waiting}
    >
      <Icon color="foreground" name={way.icon} width={20} />
      <View style={styles.rowWords}>
        <Text style={styles.label}>{way.label}</Text>
        <Text style={styles.note}>{way.note}</Text>
      </View>
      <RateRowEnd way={way} color="mutedForeground" width={ROW_END_SIDE} />
    </RateRowPress>
  )
}

const LARGE_TEXT = 1.3
const ROW_END_SIDE = 16
// Two of them still fit beside each other on a phone 320 wide.
const NARROWEST_DOOR = 128

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    block: {
      alignSelf: 'stretch',
      gap: design.dialogGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      lineHeight: design.titleSize + 7,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    doors: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    stackedDoors: {
      flexDirection: 'column',
      flexWrap: 'nowrap',
    },
    door: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: NARROWEST_DOOR,
      gap: 12,
      padding: 8,
      paddingBottom: 14,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    stackedDoor: {
      flexBasis: 'auto',
    },
    doorWords: {
      gap: 2,
      paddingHorizontal: 4,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
      fontWeight: '600',
    },
    note: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    rows: {
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    row: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingHorizontal: 16,
      paddingVertical: 10,
    },
    laterRow: {
      borderTopWidth: 1,
      borderColor: design.border,
    },
    rowWords: {
      flex: 1,
    },
    waiting: {
      opacity: 0.6,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
  })

  return styles
}

prepareStyles(createStyles)

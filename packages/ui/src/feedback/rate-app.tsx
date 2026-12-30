import { useState } from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import type { MobileAppStore } from '../buttons/mobile-app-store-registry'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { DoorPicture, type RateDoor } from './rate-app-pictures'
import { pickStoreOfPhone } from './rate-app-rules'
import {
  englishRateAppWords,
  pickRateLabel,
  type RateAppWords,
} from './rate-app-words'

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
} from './rate-app-rules'
export { useRatingMoment } from './use-rating-moment'

// Put this in settings or help, where people go on their own. Both ways are
// always there, for everybody and equally large. Don't open it by itself as a
// window: Apple turns down apps with their own window that asks for a rating.
// To ask at a good moment, use useRatingMoment and the store's own window.
interface RateAppProps {
  appName: string
  // Open your page in the store. When it fails, throw or reject.
  onOpenStore: () => void | Promise<void>
  // Open your own screen for messages, such as FeedbackScreen.
  onWriteToUs: () => void
  // Without it, the store of the phone.
  store?: MobileAppStore
  // Two pictures side by side, or two quiet lines between other settings.
  layout?: 'doors' | 'rows'
  words?: SomeWords<RateAppWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function RateApp({
  appName,
  onOpenStore,
  onWriteToUs,
  store = pickStoreOfPhone(Platform.OS),
  layout = 'doors',
  words: passedWords,
  style,
  entrance,
}: RateAppProps) {
  const styles = useStyles(createStyles)
  const words = useWords('rateApp', englishRateAppWords, passedWords)
  const { fontScale } = useWindowDimensions()
  const { isSending, problem, send } = useScreenSend(words.storeFailed)
  const problemMessage = problem?.message ?? ''
  const isStacked = fontScale > LARGE_TEXT

  function openStore() {
    send(async function leaveForStore() {
      await onOpenStore()
    })
  }

  const doors = [
    {
      door: 'store',
      icon: 'star',
      label: pickRateLabel(store, words),
      note: words.rateNote,
      role: 'link',
      isWaiting: isSending,
      onPress: openStore,
    },
    {
      door: 'team',
      icon: 'mail',
      label: words.writeToUs,
      note: words.writeNote,
      role: 'button',
      isWaiting: false,
      onPress: onWriteToUs,
    },
  ] as const

  return (
    <Entrance preset={entrance} style={[styles.block, style]}>
      <Text role="heading" style={styles.title}>
        {words.title(appName)}
      </Text>

      {layout == 'doors' && (
        <View style={[styles.doors, isStacked && styles.stackedDoors]}>
          {doors.map(function showDoor(door) {
            return <Door key={door.door} {...door} isStacked={isStacked} />
          })}
        </View>
      )}

      {layout == 'rows' && (
        <View style={styles.rows}>
          {doors.map(function showRow(door, position) {
            return <DoorRow key={door.door} {...door} isFirst={position == 0} />
          })}
        </View>
      )}

      {problemMessage != '' && (
        <Text style={styles.problem}>{problemMessage}</Text>
      )}
      <Announcement words={problemMessage} />
    </Entrance>
  )
}

interface WayProps {
  door: RateDoor
  icon: IconName
  label: string
  note: string
  // The store is another app, the message is a screen of this one.
  role: 'link' | 'button'
  isWaiting: boolean
  onPress: () => void
}

interface DoorProps extends WayProps {
  isStacked: boolean
}

function Door({
  door,
  label,
  note,
  role,
  isWaiting,
  isStacked,
  onPress,
}: DoorProps) {
  const styles = useStyles(createStyles)
  const [isTouched, setIsTouched] = useState(false)

  function touch() {
    setIsTouched(true)
  }

  function letGo() {
    setIsTouched(false)
  }

  return (
    <Pressable
      accessibilityLabel={`${label}, ${note}`}
      accessibilityRole={role}
      aria-busy={isWaiting}
      style={[
        styles.door,
        isStacked && styles.stackedDoor,
        isWaiting && styles.waiting,
      ]}
      onHoverIn={touch}
      onHoverOut={letGo}
      onPress={onPress}
      onPressIn={touch}
      onPressOut={letGo}
    >
      <DoorPicture door={door} isTouched={isTouched} />
      <View style={styles.doorWords}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.note}>{note}</Text>
      </View>
    </Pressable>
  )
}

interface DoorRowProps extends WayProps {
  isFirst: boolean
}

function DoorRow({
  icon,
  label,
  note,
  role,
  isWaiting,
  isFirst,
  onPress,
}: DoorRowProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()

  return (
    <Pressable
      accessibilityLabel={`${label}, ${note}`}
      accessibilityRole={role}
      aria-busy={isWaiting}
      style={function pickRowLook({ pressed }) {
        return [
          styles.row,
          isFirst == false && styles.laterRow,
          (pressed || isWaiting) && styles.waiting,
        ]
      }}
      onPress={onPress}
    >
      <Icon color="foreground" name={icon} width={20} />
      <View style={styles.rowWords}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.note}>{note}</Text>
      </View>
      <Icon
        color="mutedForeground"
        name={pickRowEnd(role, isRightToLeft)}
        width={ROW_END_SIDE}
      />
    </Pressable>
  )
}

function pickRowEnd(role: 'link' | 'button', isRightToLeft: boolean): IconName {
  if (role == 'link') {
    return 'external-link'
  }

  if (isRightToLeft) {
    return 'chevron-left'
  }

  return 'chevron-right'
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

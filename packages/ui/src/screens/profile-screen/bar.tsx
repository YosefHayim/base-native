// The bar of the profile screen and the picture that travels into it. It follows
// the scrolling of the screen, so it can't stand alone.
import type { ReactNode } from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Icon, type IconName } from '../../icons/icon/icon'
import { AnimatedText, Text } from '../../words-and-labels/text/text'
import { PROFILE_PICTURE_SIDE } from '../profile-top'
import type { ProfileWords } from './words'

export const SIDE_GAP = 24
export const BAR_HEIGHT = 52
const SMALL_PICTURE_SIDE = 32
const SMALL_PICTURE_START_AFTER_BACK = 58

// From the bar down to the large picture, and from there up into the bar.
export const PICTURE_DROP = 12
const PICTURE_TRAVEL =
  PICTURE_DROP + BAR_HEIGHT - (BAR_HEIGHT - SMALL_PICTURE_SIDE) / 2

interface ProfileBarProps {
  name: string
  words: ProfileWords
  scrolled: Animated.Value
  top: number
  onEdit: (() => void) | undefined
  onShare: (() => void) | undefined
  onBack: (() => void) | undefined
}

export function ProfileBar({
  name,
  words,
  scrolled,
  top,
  onEdit,
  onShare,
  onBack,
}: ProfileBarProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()

  // The name under the picture has left the screen here.
  const smallNameShare = scrolled.interpolate({
    inputRange: [PICTURE_TRAVEL, PICTURE_TRAVEL + 28],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  const smallNameRise = smallNameShare.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0],
  })

  let backIcon: IconName = 'chevron-left'

  if (isRightToLeft) {
    backIcon = 'chevron-right'
  }

  return (
    <View style={[styles.bar, { height: top + BAR_HEIGHT }]}>
      <Animated.View style={[styles.barLine, { opacity: smallNameShare }]} />

      {onBack != null && (
        <BarButton icon={backIcon} label={words.back} onPress={onBack} />
      )}

      <View aria-hidden style={styles.barMiddle}>
        <AnimatedText
          numberOfLines={1}
          style={[
            styles.smallName,
            onBack == null && styles.smallNameWithoutBack,
            {
              opacity: smallNameShare,
              transform: [{ translateY: smallNameRise }],
            },
          ]}
        >
          {name}
        </AnimatedText>
      </View>

      {onShare != null && (
        <BarButton icon="share" label={words.share} onPress={onShare} />
      )}
      {onEdit != null && <EditButton label={words.edit} onPress={onEdit} />}
    </View>
  )
}

interface TravellingPictureProps {
  hasBack: boolean
  roomBesidePage: number
  scrolled: Animated.Value
  top: number
  children: ReactNode
}

// One picture for both places. It scrolls up with the page, gets smaller on the
// way and stays in the bar, so nobody loses sight of whose page this is.
export function TravellingPicture({
  hasBack,
  roomBesidePage,
  scrolled,
  top,
  children,
}: TravellingPictureProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()

  let sideways = -roomBesidePage
  let origin = 'top left'

  if (hasBack) {
    sideways += SMALL_PICTURE_START_AFTER_BACK - SIDE_GAP
  }

  if (isRightToLeft) {
    sideways = -sideways
    origin = 'top right'
  }

  const translateY = scrolled.interpolate({
    inputRange: [0, PICTURE_TRAVEL],
    outputRange: [0, -PICTURE_TRAVEL],
    extrapolateRight: 'clamp',
  })

  const translateX = scrolled.interpolate({
    inputRange: [0, PICTURE_TRAVEL],
    outputRange: [0, sideways],
    extrapolate: 'clamp',
  })

  const scale = scrolled.interpolate({
    inputRange: [0, PICTURE_TRAVEL],
    outputRange: [1, SMALL_PICTURE_SIDE / PROFILE_PICTURE_SIDE],
    extrapolate: 'clamp',
  })

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.picture,
        {
          top: top + BAR_HEIGHT + PICTURE_DROP,
          start: roomBesidePage + SIDE_GAP,
          transform: [{ translateX }, { translateY }, { scale }],
          transformOrigin: origin,
        },
      ]}
    >
      {children}
    </Animated.View>
  )
}

interface BarButtonProps {
  icon: IconName
  label: string
  onPress: () => void
}

function BarButton({ icon, label, onPress }: BarButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [styles.barButton, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickButtonLook}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={24} name={icon} width={24} />
    </Pressable>
  )
}

interface EditButtonProps {
  label: string
  onPress: () => void
}

function EditButton({ label, onPress }: EditButtonProps) {
  const styles = useStyles(createStyles)

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [styles.edit, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickButtonLook}
      onPress={onPress}
    >
      <Text style={styles.editWords}>{label}</Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    picture: {
      position: 'absolute',
      width: PROFILE_PICTURE_SIDE,
      height: PROFILE_PICTURE_SIDE,
    },
    bar: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      flexDirection: 'row',
      alignItems: 'flex-end',
      paddingBottom: (BAR_HEIGHT - TOUCH_SIDE) / 2,
      paddingHorizontal: 12,
      backgroundColor: design.background,
    },
    barLine: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: design.border,
    },
    barMiddle: {
      flex: 1,
      height: TOUCH_SIDE,
      justifyContent: 'center',
    },
    // Leaves room for the small picture.
    smallNameWithoutBack: {
      marginStart: 54,
    },
    smallName: {
      marginStart: 44,
      color: design.foreground,
      fontSize: 17,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 22,
    },
    barButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    edit: {
      minWidth: TOUCH_SIDE,
      minHeight: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    editWords: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
    },
    pressed: {
      opacity: 0.55,
    },
  })

  return styles
}

prepareStyles(createStyles)

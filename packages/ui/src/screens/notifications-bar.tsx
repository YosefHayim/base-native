import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Icon, type IconName } from '../icons/icon/icon'
import { Text } from '../words-and-labels/text/text'
import {
  type NotificationsWords,
  useNotificationsWords,
} from './notifications-screen/words'

interface NotificationsBarProps {
  words?: Partial<NotificationsWords> | undefined
  // Each button is shown only with its action.
  onBack?: (() => void) | undefined
  onMarkAllRead?: (() => void) | undefined
  onSettings?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

// The way back, "Mark all read" and the settings.
export function NotificationsBar({
  words: passedWords,
  onBack,
  onMarkAllRead,
  onSettings,
  style,
}: NotificationsBarProps) {
  const styles = useStyles(createStyles)
  const words = useNotificationsWords(passedWords)

  return (
    <View style={[styles.bar, style]}>
      {onBack != null && (
        <BarButton icon="back" label={words.back} onPress={onBack} />
      )}

      <View style={styles.barEnd}>
        {onMarkAllRead != null && (
          <MarkAllButton label={words.markAllRead} onPress={onMarkAllRead} />
        )}
        {onSettings != null && (
          <BarButton
            icon="settings"
            label={words.settings}
            onPress={onSettings}
          />
        )}
      </View>
    </View>
  )
}

interface MarkAllButtonProps {
  label: string
  onPress: () => void
}

function MarkAllButton({ label, onPress }: MarkAllButtonProps) {
  const styles = useStyles(createStyles)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.markAll, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickLook}
      onPress={onPress}
    >
      <Text style={styles.markAllWords}>{label}</Text>
    </Pressable>
  )
}

interface BarButtonProps {
  icon: 'back' | 'settings'
  label: string
  onPress: () => void
}

function BarButton({ icon, label, onPress }: BarButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  let iconName: IconName = 'settings'

  if (icon == 'back') {
    iconName = 'chevron-left'
  }

  if (icon == 'back' && isRightToLeft) {
    iconName = 'chevron-right'
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.barButton, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickLook}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={24} name={iconName} width={24} />
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bar: {
      height: 52,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    barEnd: {
      flexDirection: 'row',
      alignItems: 'center',
      marginStart: 'auto',
    },
    barButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    markAll: {
      minHeight: TOUCH_SIDE,
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    markAllWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
    pressed: {
      opacity: 0.6,
    },
  })

  return styles
}

prepareStyles(createStyles)

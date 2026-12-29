import {
  ActivityIndicator,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Icon, type IconName } from '../icons/icon'
import { Text } from '../words-and-labels/text'

export type CallButtonVariant = 'quiet' | 'on' | 'accept' | 'end'

interface CallButtonProps {
  label: string
  icon: IconName
  variant?: CallButtonVariant
  size?: 'md' | 'lg'
  // A line through the icon: the thing is switched off.
  isCrossed?: boolean
  isWaiting?: boolean
  // Makes it a switch for a screen reader.
  pressed?: boolean
  disabled?: boolean
  // White words, because the button lies on a picture.
  isOnPicture?: boolean
  onPress: () => void
}

export function CallButton({
  label,
  icon,
  variant = 'quiet',
  size = 'md',
  isCrossed = false,
  isWaiting = false,
  pressed: isOn,
  disabled = false,
  isOnPicture = false,
  onPress,
}: CallButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isClosed = disabled || isWaiting

  const plateLooks = {
    quiet: looks.quiet,
    on: looks.on,
    accept: looks.accept,
    end: looks.end,
  }

  const inks = {
    quiet: design.foreground,
    on: design.background,
    accept: design.destructiveForeground,
    end: design.destructiveForeground,
  }

  const pictureInks = {
    quiet: design.destructiveForeground,
    on: DARK_INK,
    accept: design.destructiveForeground,
    end: design.destructiveForeground,
  }

  let ink = inks[variant]
  let iconSide = 26

  if (isOnPicture) {
    ink = pictureInks[variant]
  }

  if (size == 'lg') {
    iconSide = 32
  }

  function pickPlateLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.plate,
      size == 'lg' && looks.plateLarge,
      plateLooks[variant],
      isOnPicture && variant == 'quiet' && looks.quietOnPicture,
      isOnPicture && variant == 'on' && looks.onOnPicture,
      isOnPicture && looks.ringOnPicture,
      pressed && looks.pressed,
      disabled && looks.closed,
    ]
  }

  return (
    <View style={looks.place}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        aria-busy={isWaiting}
        aria-disabled={isClosed}
        aria-pressed={isOn}
        disabled={isClosed}
        style={pickPlateLook}
        onPress={onPress}
      >
        {isWaiting && <ActivityIndicator color={ink} />}

        {isWaiting == false && (
          <View style={variant == 'end' && icon == 'phone' && looks.hungUp}>
            <Icon color={ink} height={iconSide} name={icon} width={iconSide} />
          </View>
        )}

        {isCrossed && <View style={[looks.cross, { backgroundColor: ink }]} />}
      </Pressable>

      <Text
        aria-hidden={true}
        numberOfLines={2}
        style={[looks.label, isOnPicture && looks.labelOnPicture]}
      >
        {label}
      </Text>
    </View>
  )
}

// Everybody knows this green from the phone in their hand. It has the same
// place in light and dark.
const ACCEPT_GREEN = '#15803d'
const DARK_INK = '#111113'

const PLATE_SIDE = 64
const LARGE_PLATE_SIDE = 76

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    place: {
      width: 84,
      flexShrink: 1,
      alignItems: 'center',
      gap: 8,
    },
    plate: {
      width: PLATE_SIDE,
      height: PLATE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: PLATE_SIDE / 2,
    },
    plateLarge: {
      width: LARGE_PLATE_SIDE,
      height: LARGE_PLATE_SIDE,
      borderRadius: LARGE_PLATE_SIDE / 2,
    },
    ringOnPicture: {
      outlineColor: design.destructiveForeground,
    },
    quiet: {
      backgroundColor: design.secondary,
    },
    on: {
      backgroundColor: design.foreground,
    },
    accept: {
      backgroundColor: ACCEPT_GREEN,
    },
    end: {
      backgroundColor: design.destructive,
    },
    quietOnPicture: {
      backgroundColor: design.scrim,
    },
    onOnPicture: {
      backgroundColor: design.destructiveForeground,
    },
    pressed: {
      opacity: 0.75,
    },
    closed: {
      opacity: 0.4,
    },
    // A phone that lies on its cradle has hung up.
    hungUp: {
      transform: [{ rotate: '135deg' }],
    },
    cross: {
      position: 'absolute',
      width: 2,
      height: 32,
      borderRadius: 1,
      transform: [{ rotate: '-45deg' }],
    },
    label: {
      color: design.foreground,
      fontSize: 13,
      lineHeight: 17,
      textAlign: 'center',
    },
    labelOnPicture: {
      color: design.destructiveForeground,
    },
  })

  return looks
}

prepareLooks(describeLooks)

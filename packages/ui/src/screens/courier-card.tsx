import type { ReactNode } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Icon, type IconName } from '../icons/icon/icon'
import { Avatar } from '../people/avatar/avatar'
import type { DrawnPerson } from '../people/people-description'
import { Text } from '../words-and-labels/text/text'
import {
  type OrderTrackingWords,
  useTrackingWords,
} from './order-tracking-screen/words'

export interface OrderCourier {
  name: string
  line?: string
  picture?: ReactNode
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
}

interface CourierCardProps {
  // Without one, nothing is shown.
  courier?: OrderCourier | undefined
  onCall?: (() => void) | undefined
  onMessage?: (() => void) | undefined
  words?: Partial<OrderTrackingWords> | undefined
  style?: StyleProp<ViewStyle>
}

interface RoundButtonProps {
  label: string
  sign: IconName
  onPress: () => void
}

// Who brings the parcel, and the ways to reach them.
export function CourierCard({
  courier,
  onCall,
  onMessage,
  words: passedWords,
  style,
}: CourierCardProps) {
  const styles = useStyles(createStyles)
  const words = useTrackingWords(passedWords)

  if (courier == null) {
    return null
  }

  const { name, line, picture, person } = courier

  return (
    <View style={[styles.courier, style]}>
      {picture ?? (
        <View aria-hidden={true}>
          <Avatar entrance="none" name={name} person={person} size="lg" />
        </View>
      )}

      <View style={styles.courierWords}>
        <Text style={styles.name}>{name}</Text>
        {line != null && <Text style={styles.line}>{line}</Text>}
      </View>

      {onMessage != null && (
        <RoundButton
          label={words.message.replace('{name}', name)}
          sign="chat"
          onPress={onMessage}
        />
      )}
      {onCall != null && (
        <RoundButton
          label={words.call.replace('{name}', name)}
          sign="phone"
          onPress={onCall}
        />
      )}
    </View>
  )
}

function RoundButton({ label, sign, onPress }: RoundButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.round, pressed && styles.roundPressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickLook}
      onPress={onPress}
    >
      <Icon
        color={design.secondaryForeground}
        height={20}
        name={sign}
        width={20}
      />
    </Pressable>
  )
}

const ROUND_SIDE = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    courier: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 14,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: design.border,
    },
    courierWords: {
      flex: 1,
      gap: 1,
    },
    name: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 22,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    round: {
      width: ROUND_SIDE,
      height: ROUND_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: ROUND_SIDE / 2,
      backgroundColor: design.secondary,
    },
    roundPressed: {
      backgroundColor: design.secondaryPressed,
    },
  })

  return styles
}

prepareStyles(createStyles)

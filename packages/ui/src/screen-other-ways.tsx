import { StyleSheet, View } from 'react-native'
import { BrandIcon } from './brand-icon'
import { Icon } from './icon'
import { ScreenButton } from './screen-button'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export interface OtherWaysWords {
  or: string
  apple: string
  google: string
  passkey: string
}

interface OtherWaysProps {
  words: OtherWaysWords
  disabled?: boolean
  onApple?: (() => void) | undefined
  onGoogle?: (() => void) | undefined
  onPasskey?: (() => void) | undefined
}

// Apple asks to stand no lower and no quieter than the others, and both
// companies allow only their own words, such as "Continue with Apple".
export function OtherWays({
  words,
  disabled = false,
  onApple,
  onGoogle,
  onPasskey,
}: OtherWaysProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const hasNoWay = onApple == null && onGoogle == null && onPasskey == null

  if (hasNoWay) {
    return null
  }

  return (
    <View style={looks.whole}>
      <View style={looks.divider}>
        <View style={looks.line} />
        <Text style={looks.or}>{words.or}</Text>
        <View style={looks.line} />
      </View>

      {onApple != null && (
        <ScreenButton
          disabled={disabled}
          label={words.apple}
          sign={
            <View style={looks.sign}>
              <BrandIcon height={20} name="apple" width={20} />
            </View>
          }
          variant="outline"
          onPress={onApple}
        />
      )}

      {onGoogle != null && (
        <ScreenButton
          disabled={disabled}
          label={words.google}
          sign={
            <View style={looks.sign}>
              <BrandIcon height={18} name="google" width={18} />
            </View>
          }
          variant="outline"
          onPress={onGoogle}
        />
      )}

      {onPasskey != null && (
        <ScreenButton
          disabled={disabled}
          label={words.passkey}
          sign={
            <View style={looks.sign}>
              <Icon
                color={theme.foreground}
                height={20}
                name="fingerprint"
                width={20}
              />
            </View>
          }
          variant="outline"
          onPress={onPasskey}
        />
      )}
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    whole: {
      gap: 12,
    },
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 4,
    },
    line: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.border,
    },
    or: {
      color: theme.mutedForeground,
      fontSize: 14,
    },
    // The same box for every sign, so all three stand as far from their words.
    sign: {
      width: 20,
      height: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)

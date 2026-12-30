import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { BrandIcon } from '../icons/brand-icon'
import { FingerprintIcon } from '../icons/single/fingerprint-glyph'
import { Text } from '../words-and-labels/text'
import { ScreenButton } from './screen-button'
import { type OtherWaysProps, useOtherWaysWords } from './screen-other-ways'

// "or", then Apple, Google and passkey. A way without its function is left out,
// and with no way at all nothing is shown. Apple asks to stand no lower and no
// quieter than the others, and both companies allow only their own words.
export function OtherWaysToSignIn({
  words: passedWords,
  disabled = false,
  onApple,
  onGoogle,
  onPasskey,
  style,
}: OtherWaysProps) {
  const words = useOtherWaysWords(passedWords)
  const design = useDesign()
  const styles = useStyles(createStyles)

  if (onApple == null && onGoogle == null && onPasskey == null) {
    return null
  }

  return (
    <View style={[styles.whole, style]}>
      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.or}>{words.or}</Text>
        <View style={styles.line} />
      </View>

      {onApple != null && (
        <ScreenButton
          disabled={disabled}
          label={words.apple}
          sign={
            <View style={styles.sign}>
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
            <View style={styles.sign}>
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
            <View style={styles.sign}>
              <FingerprintIcon
                color={design.foreground}
                height={20}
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      backgroundColor: design.border,
    },
    or: {
      color: design.mutedForeground,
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

  return styles
}

prepareStyles(createStyles)

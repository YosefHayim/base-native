import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useWords } from '../hooks/use-words'
import { BrandIcon } from '../icons/brand-icon'
import { FingerprintIcon } from '../icons/single/fingerprint-glyph'
import { Text } from '../words-and-labels/text'
import { ScreenButton } from './screen-button'

export interface OtherWaysWords {
  or: string
  apple: string
  google: string
  passkey: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    screenOtherWays: OtherWaysWords
  }
}

const englishWords = {
  or: 'or',
  apple: 'Continue with Apple',
  google: 'Continue with Google',
  passkey: 'Use a passkey',
}

interface OtherWaysProps {
  // The words the screen was given. They win over the app's.
  words?: Partial<OtherWaysWords> | undefined
  disabled?: boolean
  onApple?: (() => void) | undefined
  onGoogle?: (() => void) | undefined
  onPasskey?: (() => void) | undefined
}

// Apple asks to stand no lower and no quieter than the others, and both
// companies allow only their own words, such as "Continue with Apple".
export function OtherWays({
  words: passedWords,
  disabled = false,
  onApple,
  onGoogle,
  onPasskey,
}: OtherWaysProps) {
  const words = useWords('screenOtherWays', englishWords, passedWords)
  const design = useDesign()
  const styles = useStyles(createStyles)
  const hasNoWay = onApple == null && onGoogle == null && onPasskey == null

  if (hasNoWay) {
    return null
  }

  return (
    <View style={styles.whole}>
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

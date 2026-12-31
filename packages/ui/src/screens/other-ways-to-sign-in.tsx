import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text/text'
import { ScreenButton } from './screen-button'
import {
  type OtherWaysProps,
  useOtherWaysWords,
  WayLogo,
} from './screen-other-ways'

export type { WayToSignIn } from './screen-other-ways'

// "or", then one button for each way. With no ways, nothing is shown.
export function OtherWaysToSignIn({
  ways = [],
  onSignInWith,
  words: passedWords,
  disabled = false,
  style,
}: OtherWaysProps) {
  const words = useOtherWaysWords(passedWords)
  const styles = useStyles(createStyles)

  if (ways.length == 0 || onSignInWith == null) {
    return null
  }

  return (
    <View style={[styles.whole, style]}>
      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.or}>{words.or}</Text>
        <View style={styles.line} />
      </View>

      {ways.map(function showWay(way) {
        return (
          <ScreenButton
            key={way}
            disabled={disabled}
            label={words[way]}
            sign={
              <View style={styles.sign}>
                <WayLogo way={way} />
              </View>
            }
            variant="outline"
            onPress={function signInThisWay() {
              onSignInWith(way)
            }}
          />
        )
      })}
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
    // The same box for every logo, so all stand as far from their words.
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

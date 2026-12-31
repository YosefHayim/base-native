import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text/text'
import {
  type AskPermissionWords,
  useAskPermissionWords,
} from './ask-permission-screen/words'

interface SettingsStepsProps {
  // The way to the switch, one press each: "Notifications", "Kiln".
  steps?: readonly string[]
  words?: Partial<AskPermissionWords> | undefined
  style?: StyleProp<ViewStyle>
}

const NO_STEPS: readonly string[] = []

// "It's off for this app", and the numbered way to turn it on in Settings.
export function SettingsSteps({
  steps = NO_STEPS,
  words: passedWords,
  style,
}: SettingsStepsProps) {
  const words = useAskPermissionWords(passedWords)
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.steps, style]}>
      <Text style={styles.stepsTitle}>{words.blocked}</Text>

      {[...steps.entries()].map(function showStep([position, step]) {
        return (
          <View accessible={true} key={step} style={styles.step}>
            <Text style={styles.stepNumber}>{position + 1}</Text>
            <Text style={styles.stepWords}>{step}</Text>
          </View>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    steps: {
      gap: 4,
    },
    stepsTitle: {
      paddingBottom: 8,
      color: design.foreground,
      fontSize: 16,
      lineHeight: 23,
    },
    step: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    stepNumber: {
      minWidth: 12,
      color: design.mutedForeground,
      fontSize: 16,
      fontVariant: ['tabular-nums'],
    },
    stepWords: {
      flex: 1,
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 23,
    },
  })

  return styles
}

prepareStyles(createStyles)

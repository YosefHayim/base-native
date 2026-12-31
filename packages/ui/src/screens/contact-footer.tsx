import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text/text'
import { type HelpWords, useHelpWords } from './help-screen/words'
import { ScreenButton } from './screen-button'

interface ContactFooterProps {
  // What was searched for and how many answers were read. Both go along.
  search?: string
  readCount?: number
  // The main button once the answers didn't help.
  main?: boolean
  words?: Partial<HelpWords> | undefined
  // Without it, nothing is shown.
  onPress?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

// "Write to us", and above it what the team will see.
export function ContactFooter({
  search = '',
  readCount = 0,
  main = false,
  words: passedWords,
  onPress,
  style,
}: ContactFooterProps) {
  const styles = useStyles(createStyles)
  const words = useHelpWords(passedWords)

  if (onPress == null) {
    return null
  }

  let passedOn: string | null = null
  let variant: 'main' | 'outline' = 'outline'

  if (search != '' && readCount > 0) {
    passedOn = words.passOnBoth(search, readCount)
  } else if (search != '') {
    passedOn = words.passOnSearch(search)
  } else if (readCount > 0) {
    passedOn = words.passOnAnswers(readCount)
  }

  if (main) {
    variant = 'main'
  }

  return (
    <View style={[styles.contact, style]}>
      {passedOn != null && <Text style={styles.passedOn}>{passedOn}</Text>}
      <ScreenButton label={words.contact} variant={variant} onPress={onPress} />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    contact: {
      gap: 12,
    },
    passedOn: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)

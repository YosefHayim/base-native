import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { prepareStyles, useStyles } from '../design/touchmade'
import { ScreenButton } from './screen-button'
import { type SuccessWords, useSuccessWords } from './success-screen-words'

interface SuccessButtonsProps {
  onDone?: (() => void) | undefined
  // A second, quiet way on, such as opening the booking.
  onMore?: (() => void) | undefined
  words?: Partial<SuccessWords> | undefined
  style?: StyleProp<ViewStyle>
}

// "Done", and under it a quiet second way on. A button without its function is
// left out.
export function SuccessButtons({
  onDone,
  onMore,
  words: passedWords,
  style,
}: SuccessButtonsProps) {
  const words = useSuccessWords(passedWords)
  const styles = useStyles(createStyles)

  if (onDone == null && onMore == null) {
    return null
  }

  return (
    <View style={[styles.ways, style]}>
      {onDone != null && <ScreenButton label={words.done} onPress={onDone} />}

      {onMore != null && (
        <ScreenButton label={words.more} variant="quiet" onPress={onMore} />
      )}
    </View>
  )
}

function createStyles() {
  const styles = StyleSheet.create({
    ways: {
      gap: 4,
    },
  })

  return styles
}

prepareStyles(createStyles)

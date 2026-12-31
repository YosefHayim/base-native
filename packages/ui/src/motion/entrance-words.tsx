import { type StyleProp, StyleSheet, type TextStyle, View } from 'react-native'

import { useDesign } from '../design/design-provider'
import { Text } from '../words-and-labels/text/text'
import type { EntrancePreset } from './entrance/entrance'
import { EntranceGroup } from './entrance-group'

interface EntranceWordsProps {
  children: string
  preset?: EntrancePreset | undefined
  style?: StyleProp<TextStyle>
}

const SPACE_SHARE_OF_FONT = 0.28

// A sentence that appears word by word. It is split only at spaces, so letters
// that are written joined stay joined.
export function EntranceWords({ children, preset, style }: EntranceWordsProps) {
  const design = useDesign()
  const words = children.split(' ').filter(function isWord(word) {
    return word != ''
  })
  const ownFontSize = StyleSheet.flatten(style)?.fontSize
  let fontSize = design.bodySize

  if (typeof ownFontSize == 'number') {
    fontSize = ownFontSize
  }

  const textStyle = [{ color: design.foreground, fontSize }, style]

  return (
    <View>
      {/* A screen reader gets the sentence once, not one word at a time. */}
      <Text style={styles.spokenSentence}>{children}</Text>

      <View aria-hidden>
        <EntranceGroup
          preset={preset}
          style={[styles.line, { columnGap: fontSize * SPACE_SHARE_OF_FONT }]}
        >
          {words.map(function showWord(word, position) {
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: a word can come twice, and words never change places
              <Text key={position} style={textStyle}>
                {word}
              </Text>
            )
          })}
        </EntranceGroup>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  spokenSentence: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    opacity: 0.01,
  },
  line: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
})

import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, type TextStyle } from 'react-native'
import { writeLabelId } from '../design/spoken-name'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'
import { splitPlace } from '../motion/style-places'
import { Text } from '../words-and-labels/text/text'

interface LabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
  // The id of the switch or checkbox that a screen reader calls by these words.
  htmlFor?: string
  entrance?: EntrancePreset
}

export function Label({ children, style, htmlFor, entrance }: LabelProps) {
  const styles = useStyles(createStyles)
  const { place, look } = splitPlace<TextStyle>(style, styles.label)

  return (
    <Entrance preset={entrance} style={place}>
      <Text nativeID={writeLabelId(htmlFor)} style={look}>
        {children}
      </Text>
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)

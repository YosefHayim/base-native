import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, type TextStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { writeLabelId } from '../design/spoken-name'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

interface LabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
  // The id of the switch or checkbox that a screen reader calls by these words.
  htmlFor?: string
  entrance?: EntrancePreset
}

export function Label({ children, style, htmlFor, entrance }: LabelProps) {
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance}>
      <Text nativeID={writeLabelId(htmlFor)} style={[looks.label, style]}>
        {children}
      </Text>
    </Entrance>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)

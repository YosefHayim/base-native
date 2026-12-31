// How a tag works. How it looks is in tag.tsx.
import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { englishTagWords, type TagWords } from './words'

export interface TagProps {
  label: string
  // With it, the tag has a cross that takes it away.
  onRemove?: () => void
  words?: SomeWords<TagWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TagCloseProps {
  label: string
  words: SomeWords<TagWords> | undefined
  onRemove: () => void
  style: StyleProp<TextStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function TagClose({
  label,
  words: passedWords,
  onRemove,
  style,
  pressedStyle,
  children,
}: TagCloseProps) {
  const design = useDesign()
  const words = useWords('tag', englishTagWords, passedWords)

  return (
    <Pressable
      accessibilityLabel={words.removeTag(label)}
      accessibilityRole="button"
      hitSlop={design.actionGap}
      onPress={onRemove}
      style={function pickCloseLook({ pressed }) {
        return [style, pressed && pressedStyle]
      }}
    >
      {children}
    </Pressable>
  )
}

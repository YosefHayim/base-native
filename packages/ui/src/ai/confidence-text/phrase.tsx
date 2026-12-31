import { Text } from '../../words-and-labels/text/text'

export interface PhraseProps {
  text: string
  levelLabel: string
  isOpen: boolean
  onPress: () => void
}

export function Phrase({ text, levelLabel, isOpen, onPress }: PhraseProps) {
  return (
    <Text
      accessibilityLabel={`${text}, ${levelLabel}`}
      accessibilityRole="button"
      aria-expanded={isOpen}
      onPress={onPress}
      suppressHighlighting
    >
      {text}
    </Text>
  )
}

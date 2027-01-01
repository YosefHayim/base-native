import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

interface ChartHeadingProps {
  title: string
  line: string
  // Such as two months. Without choices there are only words.
  choices?: readonly string[]
  chosen?: string
  onChoose?: (choice: string) => void
}

// The words above a chart, and what it can show.
export function ChartHeading({
  title,
  line,
  choices = [],
  chosen = '',
  onChoose,
}: ChartHeadingProps) {
  function chooseAnother(choice: string) {
    // A second press on the same choice sends an empty name.
    if (choice != '') {
      onChoose?.(choice)
    }
  }

  return (
    <View style={styles.heading}>
      <View style={styles.words}>
        <ShowcaseTitle>{title}</ShowcaseTitle>
        <Text style={styles.line}>{line}</Text>
      </View>

      {choices.length > 0 && (
        <ToggleGroup
          entrance="none"
          onValueChange={chooseAnother}
          size="sm"
          type="single"
          value={chosen}
          variant="outline"
        >
          {choices.map(function showChoice(choice) {
            return (
              <ToggleGroupItem key={choice} value={choice}>
                {choice}
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 14,
  },
  words: {
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})

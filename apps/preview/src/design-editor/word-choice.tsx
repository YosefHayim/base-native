import type { ReactNode } from 'react'
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  type TextStyle,
  View,
} from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'

import { docsColors } from '@/docs/theme/docs-colors'

export interface NamedChoice<Id> {
  id: Id
  name: string
  look?: TextStyle
}

interface WordChoiceProps<Id> {
  title: string
  choices: readonly NamedChoice<Id>[]
  chosenId: Id
  // One line that scrolls, for a narrow screen.
  isShort: boolean
  onChoose: (id: Id) => void
}

export function WordChoice<Id extends string>({
  title,
  choices,
  chosenId,
  isShort,
  onChoose,
}: WordChoiceProps<Id>) {
  const styles = useStyles(createStyles)

  const words = choices.map(function showWord(choice) {
    const isChosen = choice.id == chosenId

    function handlePress() {
      onChoose(choice.id)
    }

    return (
      <Pressable
        accessibilityRole="button"
        aria-pressed={isChosen}
        key={choice.id}
        style={[styles.word, isChosen && styles.chosenWord]}
        onPress={handlePress}
      >
        <Text style={[styles.name, choice.look, isChosen && styles.chosenName]}>
          {choice.name}
        </Text>
      </Pressable>
    )
  })

  if (isShort) {
    return <ShortLine title={title}>{words}</ShortLine>
  }

  return (
    <View aria-label={title} role="group" style={styles.words}>
      {words}
    </View>
  )
}

function ShortLine({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  const styles = useStyles(createStyles)

  return (
    <ScrollView
      aria-label={title}
      contentContainerStyle={styles.shortLine}
      horizontal
      role="group"
      showsHorizontalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    words: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    shortLine: {
      alignItems: 'center',
      gap: 6,
    },
    word: {
      height: 32,
      justifyContent: 'center',
      paddingHorizontal: 10,
      borderWidth: 1,
      borderColor: docsColors.hairline,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    chosenWord: {
      borderColor: design.foreground,
    },
    name: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
    },
    chosenName: {
      color: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)

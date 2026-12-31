import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { SearchIcon } from '../icons/single/search-glyph'
import { Text } from '../words-and-labels/text/text'
import { markFoundWords } from './help-search'
import { SearchResults as ResultGroups } from './search-screen/results'
import { countResults, type SearchAnswer } from './search-screen/rules'
import { type SearchWords, useSearchWords } from './search-screen/words'

interface SearchResultsProps {
  answer: SearchAnswer
  // The words this answer belongs to. They stand out in it.
  text: string
  // What is in the field now.
  typed?: string
  // Offers the answer's ways to end what is typed, over the results.
  withCompletions?: boolean
  words?: Partial<SearchWords> | undefined
  onOpen: (resultId: string, groupId: string) => void
  onSearch?: ((text: string) => void) | undefined
  style?: StyleProp<ViewStyle>
}

const MOST_COMPLETIONS = 3

// What was found, in its groups.
export function SearchResults({
  answer,
  text,
  typed = text,
  withCompletions = false,
  words: passedWords,
  onOpen,
  onSearch,
  style,
}: SearchResultsProps) {
  const styles = useStyles(createStyles)
  const words = useSearchWords(passedWords)
  const completions = answer.completions ?? []
  const hasCompletions =
    withCompletions && onSearch != null && completions.length > 0
  const hasResults = countResults(answer) > 0

  if (hasCompletions == false && hasResults == false) {
    return null
  }

  return (
    <View style={[styles.found, style]}>
      {hasCompletions && (
        <Completions
          completions={completions}
          text={typed}
          onSearch={onSearch}
        />
      )}

      {hasResults && (
        <ResultGroups
          answer={answer}
          showAllLabel={words.showAll}
          text={text}
          onOpen={onOpen}
        />
      )}
    </View>
  )
}

interface CompletionsProps {
  completions: readonly string[]
  text: string
  onSearch: (text: string) => void
}

// What is typed steps back, and the words that come next stand out.
function Completions({ completions, text, onSearch }: CompletionsProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const shownCompletions = completions.slice(0, MOST_COMPLETIONS)

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [styles.completion, pressed && styles.pressed]
  }

  return (
    <View style={styles.completions}>
      {shownCompletions.map(function showCompletion(completion) {
        return (
          <Pressable
            accessibilityLabel={completion}
            accessibilityRole="button"
            key={completion}
            style={pickRowLook}
            onPress={function chooseCompletion() {
              onSearch(completion)
            }}
          >
            <SearchIcon color={design.mutedForeground} height={20} width={20} />
            <Text numberOfLines={1} style={styles.completionWords}>
              {markFoundWords(completion, text).map(function showPart(part) {
                return (
                  <Text
                    key={part.start}
                    style={part.isFound && styles.typedPart}
                  >
                    {part.text}
                  </Text>
                )
              })}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    found: {
      gap: 24,
    },
    completions: {
      marginTop: -8,
    },
    completion: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    completionWords: {
      flex: 1,
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 22,
    },
    typedPart: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    pressed: {
      opacity: 0.55,
    },
  })

  return styles
}

prepareStyles(createStyles)

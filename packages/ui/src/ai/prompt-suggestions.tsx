import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { Text } from '../words-and-labels/text'
import { SuggestionButton } from './prompt-suggestions-button'
import {
  type PromptSuggestionsProps,
  SuggestionList,
  SuggestionRow,
  SuggestionsBox,
  usePickedSuggestion,
} from './prompt-suggestions-parts'

export type {
  PromptSuggestion,
  PromptSuggestionsVariant,
} from './prompt-suggestions-button'
export type { PromptSuggestionsLayout } from './prompt-suggestions-parts'

export function PromptSuggestions({
  suggestions,
  onSuggestionPress,
  variant = 'chip',
  layout = 'row',
  inset = 0,
  title,
  label,
  disabled: isDisabled = false,
  words,
  style,
  entrance,
}: PromptSuggestionsProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { pickedId, pick } = usePickedSuggestion(onSuggestionPress)

  const buttons = suggestions.map(function showSuggestion(suggestion) {
    return (
      <SuggestionButton
        isDisabled={isDisabled}
        isLeftOut={pickedId != null && pickedId != suggestion.id}
        isPicked={pickedId == suggestion.id}
        key={suggestion.id}
        layout={layout}
        onPress={pick}
        suggestion={suggestion}
        variant={variant}
      />
    )
  })

  return (
    <SuggestionsBox entrance={entrance} style={[styles.frame, style]}>
      {title != null && <Text style={styles.title}>{title}</Text>}

      <SuggestionList label={label} words={words}>
        {layout == 'wrap' && <View style={styles.wrap}>{buttons}</View>}

        {layout == 'row' && (
          <SuggestionRow
            contentStyle={styles.row}
            drawMoreSign={function drawChevron(isRightToLeft) {
              return (
                <View
                  style={[
                    styles.moreMark,
                    isRightToLeft && styles.moreMarkLeft,
                  ]}
                >
                  <ChevronDownIcon color={design.foreground} width={14} />
                </View>
              )
            }}
            inset={inset}
            moreButtonStyle={styles.moreButton}
            moreStyle={styles.more}
          >
            {buttons}
          </SuggestionRow>
        )}
      </SuggestionList>
    </SuggestionsBox>
  )
}

const MORE_SIDE = 32

// The scrolling row cuts off what is outside, so a focus ring needs room.
const FOCUS_RING_ROOM = 5

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      gap: 10,
    },
    title: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    row: {
      gap: 8,
      paddingVertical: FOCUS_RING_ROOM,
    },
    wrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    more: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      end: 6,
      justifyContent: 'center',
    },
    moreButton: {
      width: MORE_SIDE,
      height: MORE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: MORE_SIDE / 2,
      backgroundColor: design.background,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
    },
    moreMark: {
      transform: [{ rotate: '-90deg' }],
    },
    moreMarkLeft: {
      transform: [{ rotate: '90deg' }],
    },
  })

  return styles
}

prepareStyles(createStyles)

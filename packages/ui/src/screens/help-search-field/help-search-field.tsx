import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { drawFocusRing } from '../../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { CloseIcon } from '../../icons/single/close-glyph'
import { SearchIcon } from '../../icons/single/search-glyph'
import { TextInput } from '../../words-and-labels/text/text'
import { type HelpWords, useHelpWords } from '../help-screen/words'
import { useHelpSearchField } from './parts'

interface HelpSearchFieldProps {
  typed: string
  onChangeText: (typed: string) => void
  words?: Partial<HelpWords> | undefined
  style?: StyleProp<ViewStyle>
}

// As high as the fields and buttons of the other screens.
export function HelpSearchField({
  typed,
  onChangeText,
  words: passedWords,
  style,
}: HelpSearchFieldProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const words = useHelpWords(passedWords)
  const { field, isFocused, enter, leave, clearSearch } =
    useHelpSearchField(onChangeText)

  return (
    <View style={[styles.search, isFocused && styles.searchFocused, style]}>
      <TextInput
        accessibilityLabel={words.search}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder={words.search}
        placeholderTextColor={design.mutedForeground}
        ref={field}
        returnKeyType="search"
        role="searchbox"
        style={styles.searchInput}
        value={typed}
        onBlur={leave}
        onChangeText={onChangeText}
        onFocus={enter}
      />

      {/* Lies over the field, so a press on it still opens the keyboard. */}
      <View style={styles.searchSign}>
        <SearchIcon color={design.mutedForeground} height={20} width={20} />
      </View>

      {typed != '' && (
        <Pressable
          accessibilityLabel={words.clearSearch}
          accessibilityRole="button"
          style={styles.clear}
          onPress={clearSearch}
        >
          <CloseIcon color={design.mutedForeground} height={20} width={20} />
        </Pressable>
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    search: {
      height: 52,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    searchFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    searchInput: {
      height: 50,
      paddingStart: 46,
      paddingEnd: 52,
      color: design.foreground,
      // A smaller size makes Safari on iPhone zoom into the field.
      fontSize: 16,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    searchSign: {
      position: 'absolute',
      top: 15,
      start: 16,
      pointerEvents: 'none',
    },
    clear: {
      position: 'absolute',
      top: 0,
      end: 0,
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)

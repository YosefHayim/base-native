import { Pressable, StyleSheet, View } from 'react-native'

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
import { type SettingsSearchProps, useSettingsSearch } from './parts'

// The field above the settings that finds one of them.
export function SettingsSearch(settings: SettingsSearchProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const search = useSettingsSearch(settings)

  return (
    <View
      style={[
        styles.search,
        search.isFocused && styles.searchFocused,
        settings.style,
      ]}
    >
      <SearchIcon color={design.mutedForeground} height={20} width={20} />
      <TextInput
        accessibilityLabel={search.words.searchSettings}
        autoCapitalize="none"
        autoCorrect={false}
        inputMode="search"
        placeholder={search.words.searchSettings}
        placeholderTextColor={design.mutedForeground}
        returnKeyType="search"
        style={[
          styles.searchInput,
          search.isRightToLeft && styles.searchFromTheRight,
        ]}
        value={settings.searched}
        onBlur={search.leaveField}
        onChangeText={settings.onChange}
        onFocus={search.enterField}
      />
      {settings.searched != '' && (
        <Pressable
          accessibilityLabel={search.words.clearSearch}
          accessibilityRole="button"
          style={styles.clear}
          onPress={search.clearSearch}
        >
          <CloseIcon color={design.mutedForeground} height={18} width={18} />
        </Pressable>
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    search: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      paddingStart: 14,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.accent,
    },
    searchFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    searchInput: {
      flex: 1,
      minHeight: 48,
      paddingHorizontal: 10,
      color: design.foreground,
      // A smaller size makes Safari on iPhone zoom into the field.
      fontSize: 16,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    searchFromTheRight: {
      textAlign: 'right',
    },
    clear: {
      width: 44,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)

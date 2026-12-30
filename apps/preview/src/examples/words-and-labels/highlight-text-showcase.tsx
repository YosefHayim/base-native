import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { HighlightText } from 'touchmade/highlight-text'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/highlight-text.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function HighlightTextShowcase() {
  const [search, setSearch] = useState(copy.searchStart)

  return (
    <ShowcaseSheet>
      <TextField
        entrance="none"
        label={copy.searchLabel}
        onChangeText={setSearch}
        placeholder={copy.searchPlaceholder}
        value={search}
      />

      <View style={styles.dishes}>
        {copy.dishes.map(function showDish(dish) {
          return (
            <View key={dish.name}>
              <HighlightText
                search={search}
                style={styles.name}
                text={dish.name}
              />
              <HighlightText
                search={search}
                style={styles.line}
                text={dish.line}
              />
            </View>
          )
        })}
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  dishes: {
    gap: 14,
  },
  name: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})

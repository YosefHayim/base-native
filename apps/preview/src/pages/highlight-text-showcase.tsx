import { design } from 'base-native/design'
import { HighlightText } from 'base-native/highlight-text'
import { TextField } from 'base-native/text-field'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/highlight-text.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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

      <View style={looks.dishes}>
        {copy.dishes.map(function showDish(dish) {
          return (
            <View key={dish.name}>
              <HighlightText
                search={search}
                style={looks.name}
                text={dish.name}
              />
              <HighlightText
                search={search}
                style={looks.line}
                text={dish.line}
              />
            </View>
          )
        })}
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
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

import { FilterBar } from 'base-native/filter-bar'
import { Tag } from 'base-native/tag'
import { TextField } from 'base-native/text-field'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/filter-bar.json'

const searchWidth = 220

export function FilterSearchField() {
  const [typedText, setTypedText] = useState('')

  function handleType(nextTypedText: string) {
    setTypedText(nextTypedText)
  }

  return (
    <View style={looks.search}>
      <TextField
        label={copy.searchLabel}
        onType={handleType}
        placeholder={copy.searchPlaceholder}
        typedText={typedText}
      />
    </View>
  )
}

export function FilterBarPreview() {
  return (
    <FilterBar.Root>
      <FilterBar.Content>
        <FilterSearchField />
      </FilterBar.Content>

      <FilterBar.Actions>
        <Tag label={copy.chipOpen} />
      </FilterBar.Actions>
    </FilterBar.Root>
  )
}

const looks = StyleSheet.create({
  search: {
    minWidth: searchWidth,
  },
})

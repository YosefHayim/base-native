import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { FilterBar } from 'touchmade/filter-bar'
import { Tag } from 'touchmade/tag'
import { TextField } from 'touchmade/text-field'
import copy from '@/copy/filter-bar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function FilterSearchField() {
  const [searchWords, setSearchWords] = useState('')

  function handleSearchType(nextWords: string) {
    setSearchWords(nextWords)
  }

  return (
    <View style={looks.search}>
      <TextField
        entrance="none"
        label={copy.searchLabel}
        onChangeText={handleSearchType}
        placeholder={copy.searchPlaceholder}
        value={searchWords}
      />
    </View>
  )
}

export function FilterBarPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.searchNote} title={copy.searchTitle}>
        <SampleCase api={copy.searchApi} name={copy.searchName} span="half">
          <View style={looks.fill}>
            <FilterBar.Root entrance="none">
              <FilterBar.Content>
                <FilterSearchField />
              </FilterBar.Content>

              <FilterBar.Actions>
                <Tag entrance="none" label={copy.chipOpen} />
              </FilterBar.Actions>
            </FilterBar.Root>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const searchWidth = 220

const looks = StyleSheet.create({
  fill: {
    alignSelf: 'stretch',
    width: '100%',
  },
  search: {
    minWidth: searchWidth,
  },
})

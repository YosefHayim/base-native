import { FilterBar } from 'base-native/filter-bar'
import { Tag } from 'base-native/tag'
import { TextField } from 'base-native/text-field'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/filter-bar.json'

import { FittedSample } from './sample-frame'

export function FilterBarSample() {
  return (
    <FittedSample
      sampleHeight={filterBarSampleHeight}
      sampleWidth={filterBarSampleWidth}
    >
      <FilterBar.Root entrance="none">
        <FilterBar.Content>
          <View style={looks.search}>
            <TextField
              entrance="none"
              label={copy.searchLabel}
              onChangeText={keepTypedSearch}
              placeholder={copy.searchPlaceholder}
              value=""
            />
          </View>
        </FilterBar.Content>

        <FilterBar.Actions>
          <Tag entrance="none" label={copy.chipOpen} />
        </FilterBar.Actions>
      </FilterBar.Root>
    </FittedSample>
  )
}

const searchFieldWidth = 220

const looks = StyleSheet.create({
  search: {
    minWidth: searchFieldWidth,
  },
})

function keepTypedSearch() {}

const searchLabelBlock = theme.labelSize + theme.captionGap
const searchRingHeight =
  theme.focusRingWidth + theme.controlHeight + theme.focusRingWidth
const filterBarSampleHeight = searchLabelBlock + searchRingHeight
const chipLetterWidth = 8
const chipPad = theme.buttonPaddingSmall * 2
const filterBarSampleWidth =
  searchFieldWidth +
  theme.dialogGap +
  copy.chipOpen.length * chipLetterWidth +
  chipPad

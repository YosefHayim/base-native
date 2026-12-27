import { design } from 'base-native/design'
import { FilterBar } from 'base-native/filter-bar'
import { Tag } from 'base-native/tag'
import { TextField } from 'base-native/text-field'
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

const searchLabelBlock = design.labelSize + design.captionGap
const searchRingHeight =
  design.focusRingWidth + design.controlHeight + design.focusRingWidth
const filterBarSampleHeight = searchLabelBlock + searchRingHeight
const chipLetterWidth = 8
const chipPad = design.buttonPaddingSmall * 2
const filterBarSampleWidth =
  searchFieldWidth +
  design.dialogGap +
  copy.chipOpen.length * chipLetterWidth +
  chipPad

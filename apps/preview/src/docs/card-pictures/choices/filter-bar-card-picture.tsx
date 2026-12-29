import { StyleSheet, View } from 'react-native'
import { FilterBar } from 'touchmade/filter-bar'

import copy from '@/copy/filter-bar.json'

export function FilterBarCardPicture() {
  return (
    <View style={looks.sentence}>
      <FilterBar
        entrance="none"
        filters={copy.showcaseFilters}
        subject={copy.showcaseSubject}
        value={copy.showcaseChoices}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  sentence: {
    width: 210,
  },
})

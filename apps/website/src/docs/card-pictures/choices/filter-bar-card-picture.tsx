import { StyleSheet, View } from 'react-native'
import { FilterBar } from 'touchmade/filter-bar'

import copy from '@/copy/filter-bar.json'

export function FilterBarCardPicture() {
  return (
    <View style={styles.sentence}>
      <FilterBar
        entrance="none"
        filters={copy.showcaseFilters}
        subject={copy.showcaseSubject}
        value={copy.showcaseChoices}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  sentence: {
    width: 210,
  },
})

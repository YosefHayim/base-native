import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { HighlightText } from 'touchmade/highlight-text'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/address-search.json'

// The control only shows results while somebody types, so they are drawn here.
export function AddressSearchCardPicture() {
  return (
    <View style={styles.whole}>
      <View style={styles.field}>
        <Text style={styles.typed}>{copy.sampleTyped}</Text>
        <View style={styles.caret} />
      </View>

      <View style={styles.results}>
        {copy.addresses.slice(0, 2).map(function showResult(suggestion) {
          return (
            <View key={suggestion.id} style={styles.row}>
              <Icon color="mutedForeground" name="place" width={16} />
              <View>
                <HighlightText
                  search={copy.sampleTyped}
                  style={styles.title}
                  text={suggestion.title}
                  variant="quiet"
                />
                <Text style={styles.place}>{suggestion.description}</Text>
              </View>
            </View>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  whole: {
    width: 216,
    gap: 8,
  },
  field: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: design.foreground,
    borderRadius: design.radiusLarge,
  },
  typed: {
    color: design.foreground,
    fontSize: 14,
  },
  caret: {
    width: 1.5,
    height: 17,
    backgroundColor: design.foreground,
  },
  results: {
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  title: {
    fontSize: 13,
    fontWeight: '500',
  },
  place: {
    color: design.mutedForeground,
    fontSize: 12,
  },
})

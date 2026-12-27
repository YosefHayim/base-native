import { design } from 'base-native/design'
import { HighlightText } from 'base-native/highlight-text'
import { Icon } from 'base-native/icon'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/address-search.json'

// The control only shows results while somebody types, so they are drawn here.
export function AddressSearchSample() {
  return (
    <View style={looks.whole}>
      <View style={looks.field}>
        <Text style={looks.typed}>{copy.sampleTyped}</Text>
        <View style={looks.caret} />
      </View>

      <View style={looks.results}>
        {copy.addresses.slice(0, 2).map(function showResult(suggestion) {
          return (
            <View key={suggestion.id} style={looks.row}>
              <Icon color="mutedForeground" name="place" width={16} />
              <View>
                <HighlightText
                  search={copy.sampleTyped}
                  style={looks.title}
                  text={suggestion.title}
                  variant="quiet"
                />
                <Text style={looks.place}>{suggestion.description}</Text>
              </View>
            </View>
          )
        })}
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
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

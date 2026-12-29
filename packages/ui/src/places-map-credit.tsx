import { type GestureResponderEvent, StyleSheet, View } from 'react-native'

import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import {
  describeWebLink,
  openOnPhone,
  opensBesidePage,
} from './menu-button-link'
import type { MapTiles } from './places-map-tiles'
import { Text } from './text'

interface PlacesMapCreditProps {
  tiles: MapTiles
}

// Who made the map pictures. Their rules ask for it, so nothing ever covers it
// and it can't be closed.
export function PlacesMapCredit({ tiles }: PlacesMapCreditProps) {
  const looks = useLooks(describeLooks)
  const { credit, creditHref } = tiles

  function handlePress(event: GestureResponderEvent) {
    if (creditHref != null && opensBesidePage(event) == false) {
      openOnPhone(creditHref)
    }
  }

  return (
    <View style={looks.plate}>
      {creditHref == null && <Text style={looks.words}>{credit}</Text>}
      {creditHref != null && (
        <Text
          accessibilityRole="link"
          onPress={handlePress}
          style={looks.words}
          {...describeWebLink(creditHref)}
        >
          {credit}
        </Text>
      )}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    plate: {
      alignSelf: 'flex-end',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    words: {
      color: design.mutedForeground,
      fontSize: 11,
      lineHeight: 15,
    },
  })

  return looks
}

prepareLooks(describeLooks)

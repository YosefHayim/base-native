import {
  type GestureResponderEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'

import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import {
  describeWebLink,
  openOnPhone,
  opensBesidePage,
} from '../../navigation/menu-button/link'
import { Text } from '../../words-and-labels/text/text'
import type { MapTiles } from './tiles'

interface PlacesMapCreditProps {
  tiles: MapTiles
}

// Who made the map pictures. Their rules ask for it, so nothing ever covers it
// and it can't be closed.
export function PlacesMapCredit({ tiles }: PlacesMapCreditProps) {
  const styles = useStyles(createStyles)
  const { credit, creditHref } = tiles

  function handlePress(event: GestureResponderEvent) {
    if (creditHref != null && opensBesidePage(event) == false) {
      openOnPhone(creditHref)
    }
  }

  const plate = (
    <View style={styles.plate}>
      <Text style={styles.words}>{credit}</Text>
    </View>
  )

  if (creditHref == null) {
    return <View style={styles.end}>{plate}</View>
  }

  return (
    <Pressable
      accessibilityRole="link"
      onPress={handlePress}
      style={[styles.end, styles.touch]}
      {...describeWebLink(creditHref)}
    >
      {plate}
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    end: {
      alignSelf: 'flex-end',
    },
    // The plate stays small in the corner, and a finger may land above it.
    touch: {
      minWidth: TOUCH_SIDE,
      minHeight: TOUCH_SIDE,
      alignItems: 'flex-end',
      justifyContent: 'flex-end',
    },
    plate: {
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

  return styles
}

prepareStyles(createStyles)

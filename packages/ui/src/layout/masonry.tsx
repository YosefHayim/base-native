import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  MasonryBox,
  type MasonryItem,
  type MasonryProps,
} from './masonry-parts'

export type { MasonryColumns, MasonryItem } from './masonry-parts'

export function Masonry<Item extends MasonryItem>(
  settings: MasonryProps<Item>,
) {
  return <MasonryBox {...settings} PlainCard={PlainCard} />
}

// Drawn for a thing when there is no renderItem.
function PlainCard({ title }: { title: string | undefined }) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.plainCard}>
      <Text style={styles.plainTitle}>{title}</Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plainCard: {
      flex: 1,
      minHeight: 56,
      justifyContent: 'flex-end',
      padding: 12,
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    plainTitle: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)

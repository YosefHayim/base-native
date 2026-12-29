import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import type { ReorderListItem } from '../lists-and-tables/reorder-list-rules'
import { Picture } from '../media/picture'
import { Text } from '../words-and-labels/text'

export interface SortableGridItem extends ReorderListItem {
  // Of its photo. Without one the label is shown.
  address?: string
}

interface ItemFaceProps {
  item: SortableGridItem
}

// What is on a tile when the app doesn't draw it. The tile says the label, so
// the photo has none.
export function ItemFace({ item }: ItemFaceProps) {
  const looks = useLooks(describeLooks)

  if (item.address != null) {
    return (
      <Picture
        entrance="none"
        label=""
        source={{ uri: item.address }}
        style={looks.photo}
      />
    )
  }

  return (
    <View style={looks.words}>
      <Text numberOfLines={2} style={looks.label}>
        {item.label}
      </Text>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    photo: {
      height: '100%',
      borderRadius: 0,
    },
    words: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 8,
      backgroundColor: design.secondary,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)

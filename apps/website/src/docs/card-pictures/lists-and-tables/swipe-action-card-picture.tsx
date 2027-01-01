import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { SwipeAction, type SwipeButton } from 'touchmade/swipe-action'

import copy from '@/copy/swipe-action.json'

export function SwipeActionCardPicture() {
  return (
    <View style={styles.list}>
      <SwipeAction
        description="Friday, 08:40"
        entrance="none"
        title="Flight to Oslo"
        trailingButtons={bookingButtons}
      />
      <SwipeAction
        defaultRest="trailing"
        description="2 nights"
        entrance="none"
        title="Hotel"
        trailingButtons={bookingButtons}
      />
    </View>
  )
}

const listWidth = 224

const styles = StyleSheet.create({
  list: {
    width: listWidth,
    gap: design.actionGap,
  },
})

const bookingButtons: readonly SwipeButton[] = [
  { name: 'more', label: copy.more, variant: 'default' },
  { name: 'delete', label: copy.delete, variant: 'destructive' },
]

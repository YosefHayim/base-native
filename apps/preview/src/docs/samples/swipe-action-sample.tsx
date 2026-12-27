import { design } from 'base-native/design'
import { SwipeAction, type SwipeButton } from 'base-native/swipe-action'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/swipe-action.json'

export function SwipeActionSample() {
  return (
    <View style={looks.list}>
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

const looks = StyleSheet.create({
  list: {
    width: listWidth,
    gap: design.actionGap,
  },
})

const bookingButtons: readonly SwipeButton[] = [
  { name: 'more', label: copy.more, variant: 'default' },
  { name: 'delete', label: copy.delete, variant: 'destructive' },
]

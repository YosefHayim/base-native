import { StyleSheet } from 'react-native'
import { DetailList } from 'touchmade/detail-list'

import copy from '@/copy/detail-list.json'

export function DetailListCardPicture() {
  return (
    <DetailList
      columns="one"
      details={copy.orderDetails.slice(0, 3)}
      entrance="none"
      style={styles.list}
    />
  )
}

const styles = StyleSheet.create({
  list: {
    width: 216,
  },
})

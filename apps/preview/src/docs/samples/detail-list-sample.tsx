import { DetailList } from 'base-native/detail-list'
import { StyleSheet } from 'react-native'

import copy from '@/copy/detail-list.json'

export function DetailListSample() {
  return (
    <DetailList
      columns="one"
      details={copy.orderDetails.slice(0, 3)}
      entrance="none"
      style={looks.list}
    />
  )
}

const looks = StyleSheet.create({
  list: {
    width: 216,
  },
})

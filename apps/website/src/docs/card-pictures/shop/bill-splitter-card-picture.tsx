import { StyleSheet } from 'react-native'
import { BillSplitter } from 'touchmade/bill-splitter'

import copy from '@/copy/bill-splitter.json'

export function BillSplitterCardPicture() {
  return (
    <BillSplitter
      defaultValue={copy.sampleShares}
      people={copy.samplePeople}
      style={styles.bill}
      total={copy.sampleTotal}
    />
  )
}

const styles = StyleSheet.create({
  bill: {
    width: 220,
    maxWidth: '100%',
    alignSelf: 'center',
  },
})

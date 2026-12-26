import { BillSplitter } from 'base-native/bill-splitter'
import { StyleSheet } from 'react-native'

import copy from '@/copy/bill-splitter.json'

export function BillSplitterSample() {
  return (
    <BillSplitter
      defaultValue={copy.sampleShares}
      people={copy.samplePeople}
      style={looks.bill}
      total={copy.sampleTotal}
    />
  )
}

const looks = StyleSheet.create({
  bill: {
    width: 220,
    maxWidth: '100%',
    alignSelf: 'center',
  },
})

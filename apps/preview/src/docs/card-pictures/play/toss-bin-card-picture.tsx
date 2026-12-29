import { StyleSheet } from 'react-native'
import { TossBin } from 'touchmade/toss-bin'

import copy from '@/copy/toss-bin.json'

export function TossBinCardPicture() {
  return (
    <TossBin
      defaultTossedIds={['gym']}
      style={looks.bin}
      things={copy.sample}
    />
  )
}

const looks = StyleSheet.create({
  bin: {
    width: 220,
    alignSelf: 'center',
  },
})

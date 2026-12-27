import { Lyrics } from 'base-native/lyrics'
import { StyleSheet } from 'react-native'

import copy from '@/copy/lyrics.json'

export function LyricsSample() {
  return (
    <Lyrics
      label={copy.sampleLabel}
      lines={copy.exampleLines}
      position={8.7}
      size="sm"
      style={looks.sample}
    />
  )
}

const looks = StyleSheet.create({
  sample: {
    width: 200,
    height: 150,
    alignSelf: 'center',
  },
})

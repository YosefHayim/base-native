import { StyleSheet } from 'react-native'
import { Lyrics } from 'touchmade/lyrics'

import copy from '@/copy/lyrics.json'

export function LyricsCardPicture() {
  return (
    <Lyrics
      label={copy.sampleLabel}
      lines={copy.exampleLines}
      position={26.7}
      size="sm"
      style={styles.sample}
    />
  )
}

const styles = StyleSheet.create({
  sample: {
    width: 200,
    height: 150,
    alignSelf: 'center',
  },
})

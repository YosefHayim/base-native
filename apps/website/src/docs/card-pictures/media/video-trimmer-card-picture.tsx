import { StyleSheet, View } from 'react-native'
import { VideoTrimmer } from 'touchmade/video-trimmer'

import copy from '@/copy/video-trimmer.json'
import {
  drawFilmFrame,
  FILM_SECONDS,
} from '@/examples/media/video-trimmer-film'

// Without the buttons below the film, which would be too small to read here.
export function VideoTrimmerCardPicture() {
  return (
    <View style={styles.window}>
      <VideoTrimmer
        defaultValue={CARD_PICTURE_PART}
        duration={FILM_SECONDS}
        entrance="none"
        label={copy.sampleLabel}
        position={11}
        renderFrame={drawFilmFrame}
      />
    </View>
  )
}

const CARD_PICTURE_PART = { start: 6, end: 17 }

const styles = StyleSheet.create({
  window: {
    width: 208,
    height: 102,
    overflow: 'hidden',
    alignSelf: 'center',
  },
})

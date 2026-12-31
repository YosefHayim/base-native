import { StyleSheet, View } from 'react-native'
import { Icon } from 'touchmade/icon'
import type { ThemeScene } from 'touchmade/parts/theme-scene'

export interface ScenePictureProps {
  scene: ThemeScene
  // On the clock that all boxes share, so neighbors don't change together.
  startTime: number
}

// Only a browser can show both themes in a small box, so a phone shows a moon.
export function ScenePicture(_props: ScenePictureProps) {
  return (
    <View style={styles.middle}>
      <Icon name="moon" width={40} />
    </View>
  )
}

const styles = StyleSheet.create({
  middle: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

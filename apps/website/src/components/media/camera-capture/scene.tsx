import { StyleSheet, View } from 'react-native'
import { RidgePhoto } from '@/components/media/image-cropper/photo'
import { LighthousePicture } from '@/components/play/developing-photo/lighthouse'

export type CameraSide = 'sea' | 'land'

interface CameraCaptureSceneProps {
  side: CameraSide
  // How many times larger than without zoom.
  zoom: number
}

// What a camera would see: the sea in front, the hills when it turns around.
export function CameraCaptureScene({ side, zoom }: CameraCaptureSceneProps) {
  const closeness = { transform: [{ scale: zoom }] }

  if (side == 'land') {
    return (
      <View style={styles.scene}>
        <View style={[styles.land, closeness]}>
          <RidgePhoto />
        </View>
      </View>
    )
  }

  return (
    <View style={styles.scene}>
      <View style={[styles.sea, closeness]}>
        <LighthousePicture />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  scene: {
    flex: 1,
    overflow: 'hidden',
  },
  sea: {
    flex: 1,
    transformOrigin: '82% 24%',
  },
  // The hills are painted wide, so only the part with the walker is seen.
  land: {
    height: '100%',
    aspectRatio: 3 / 2,
    marginStart: '-84%',
    transformOrigin: '67% 58%',
  },
})

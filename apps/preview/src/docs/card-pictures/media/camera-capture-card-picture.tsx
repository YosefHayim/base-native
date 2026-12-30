import { StyleSheet } from 'react-native'
import { CameraCapture } from 'touchmade/camera-capture'

import copy from '@/copy/camera-capture.json'
import { CameraCaptureScene } from '@/examples/media/camera-capture-scene'

const CARD_PICTURE_MODES = [{ id: 'picture', label: copy.photoMode }]

export function CameraCaptureCardPicture() {
  return (
    <CameraCapture
      defaultGrid
      entrance="none"
      lastPicture={<CameraCaptureScene side="land" zoom={1} />}
      modes={CARD_PICTURE_MODES}
      style={styles.camera}
    >
      <CameraCaptureScene side="sea" zoom={1.2} />
    </CameraCapture>
  )
}

const styles = StyleSheet.create({
  camera: {
    width: 180,
    height: 230,
    alignSelf: 'center',
  },
})

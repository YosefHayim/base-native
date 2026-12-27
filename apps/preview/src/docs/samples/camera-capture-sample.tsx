import { CameraCapture } from 'base-native/camera-capture'
import { StyleSheet } from 'react-native'

import copy from '@/copy/camera-capture.json'
import { CameraCaptureScene } from '@/pages/camera-capture-scene'

const SAMPLE_MODES = [{ id: 'picture', label: copy.photoMode }]

export function CameraCaptureSample() {
  return (
    <CameraCapture
      defaultGrid
      entrance="none"
      lastPicture={<CameraCaptureScene side="land" zoom={1} />}
      modes={SAMPLE_MODES}
      style={looks.camera}
    >
      <CameraCaptureScene side="sea" zoom={1.2} />
    </CameraCapture>
  )
}

const looks = StyleSheet.create({
  camera: {
    width: 180,
    height: 230,
    alignSelf: 'center',
  },
})

import { Image } from 'react-native'
import { CameraCapture } from 'touchmade/camera-capture'

import copy from '@/copy/camera-capture.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const cameraWidth = { width: 270, maxWidth: '100%' } as const
const photoSize = { width: '100%', height: '100%' } as const

export const cameraCapturePlayground = createPlayground({
  control: CameraCapture,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/camera-capture': { CameraCapture },
    'react-native': { Image },
  },
  start: (
    <CameraCapture
      grid={false}
      holdToFilm
      maxSeconds={30}
      mode="picture"
      onGridChange={changesSetting('grid')}
      onModeChange={changesSetting('mode')}
      onRecordingChange={changesSetting('recording')}
      onZoomChange={changesSetting('zoom')}
      recording={false}
      style={cameraWidth}
      zoom={0}
      zoomSteps={copy.zoomSteps}
    >
      <Image source={{ uri: copy.playgroundPhoto }} style={photoSize} />
    </CameraCapture>
  ),
  leavesOut: ['defaultMode', 'defaultZoom', 'defaultGrid'],
  kinds: {
    maxSeconds: { type: 'number', least: 5, most: 60, step: 5 },
    mode: { type: 'choice', choices: ['picture', 'video'] },
    zoom: { type: 'number', least: 0, most: 0.4, step: 0.05 },
  },
})

import { Image } from 'react-native'
import { CodeScanner } from 'touchmade/code-scanner'

import copy from '@/copy/code-scanner.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const scannerWidth = { width: 260, maxWidth: '100%' } as const
const cameraSize = { width: '100%', height: '100%' } as const

export const codeScannerPlayground = createPlayground({
  control: CodeScanner,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/code-scanner': { CodeScanner },
    'react-native': { Image },
  },
  start: (
    <CodeScanner
      onTorchChange={changesSetting('torch')}
      words={{ searching: copy.showcaseSearching }}
      status="searching"
      style={scannerWidth}
      torch={false}
    >
      <Image source={{ uri: copy.playgroundPhoto }} style={cameraSize} />
    </CodeScanner>
  ),
  leavesOut: ['defaultTorch'],
})

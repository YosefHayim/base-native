import { StyleSheet } from 'react-native'
import { CodeScanner } from 'touchmade/code-scanner'

import copy from '@/copy/code-scanner.json'
import { CodeScannerScene, findSceneCode } from '@/pages/code-scanner-scene'

const SAMPLE_WIDTH = 150

export function CodeScannerSample() {
  return (
    <CodeScanner
      code={findSceneCode(SAMPLE_WIDTH)}
      entrance="none"
      words={{ found: copy.sampleFound }}
      label={copy.sampleLabel}
      status="found"
      style={looks.scanner}
    >
      <CodeScannerScene lit ticket={copy.showcaseGuest} />
    </CodeScanner>
  )
}

const looks = StyleSheet.create({
  scanner: {
    width: SAMPLE_WIDTH,
    alignSelf: 'center',
  },
})

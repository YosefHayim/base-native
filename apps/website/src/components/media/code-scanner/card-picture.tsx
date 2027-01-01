import { StyleSheet } from 'react-native'
import { CodeScanner } from 'touchmade/code-scanner'
import { CodeScannerScene, findSceneCode } from './scene'
import copy from './words.json'

const CARD_PICTURE_WIDTH = 150

export function CodeScannerCardPicture() {
  return (
    <CodeScanner
      code={findSceneCode(CARD_PICTURE_WIDTH)}
      entrance="none"
      words={{ found: copy.sampleFound }}
      label={copy.sampleLabel}
      status="found"
      style={styles.scanner}
    >
      <CodeScannerScene lit ticket={copy.showcaseGuest} />
    </CodeScanner>
  )
}

const styles = StyleSheet.create({
  scanner: {
    width: CARD_PICTURE_WIDTH,
    alignSelf: 'center',
  },
})

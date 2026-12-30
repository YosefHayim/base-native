import { useEffect, useState } from 'react'
import { StyleSheet } from 'react-native'
import { CodeScanner } from 'touchmade/code-scanner'

import copy from '@/copy/code-scanner.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import {
  CodeScannerScene,
  findSceneCode,
} from '@/examples/media/code-scanner-scene'

const SCANNER_WIDTH = 216
const SEEN_AGAIN_MILLISECONDS = 400
const sceneCode = findSceneCode(SCANNER_WIDTH)

export function CodeScannerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statusNote} title={copy.statusTitle}>
        <ExampleCase
          api={copy.searchingApi}
          name={copy.searchingName}
          span="half"
        >
          <CodeScanner label={copy.searchingLabel} style={styles.scanner}>
            <CodeScannerScene ticket={null} />
          </CodeScanner>
        </ExampleCase>

        <ExampleCase api={copy.seenApi} name={copy.seenName} span="half">
          <CodeInSight />
        </ExampleCase>

        <ExampleCase api={copy.foundApi} name={copy.foundName} span="half">
          <CodeScanner
            code={sceneCode}
            label={copy.foundLabel}
            status="found"
            style={styles.scanner}
          >
            <CodeScannerScene ticket={copy.showcaseGuest} />
          </CodeScanner>
        </ExampleCase>

        <ExampleCase api={copy.invalidApi} name={copy.invalidName} span="half">
          <CodeScanner
            code={sceneCode}
            words={{ invalid: copy.invalidWords }}
            label={copy.invalidLabel}
            status="invalid"
            style={styles.scanner}
          >
            <CodeScannerScene ticket={copy.showcaseUsedGuest} />
          </CodeScanner>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.toolsNote} title={copy.toolsTitle}>
        <ExampleCase api={copy.torchApi} name={copy.torchName} span="half">
          <ScannerWithLight />
        </ExampleCase>

        <ExampleCase api={copy.typeApi} name={copy.typeName} span="half">
          <ScannerWithTyping />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

// A camera tells about the same code again and again while it is in sight.
function CodeInSight() {
  const [code, setCode] = useState(sceneCode)

  useEffect(function keepSeeing() {
    const camera = setInterval(function seeAgain() {
      setCode({ ...sceneCode })
    }, SEEN_AGAIN_MILLISECONDS)

    return function stopCamera() {
      clearInterval(camera)
    }
  }, [])

  return (
    <CodeScanner code={code} label={copy.seenLabel} style={styles.scanner}>
      <CodeScannerScene lit ticket={copy.showcaseGuest} />
    </CodeScanner>
  )
}

function ScannerWithLight() {
  const [torch, setTorch] = useState(true)

  return (
    <CodeScanner
      label={copy.torchLabel}
      onTorchChange={setTorch}
      style={styles.scanner}
      torch={torch}
    >
      <CodeScannerScene lit={torch} ticket={null} />
    </CodeScanner>
  )
}

function ScannerWithTyping() {
  const [words, setWords] = useState(copy.typeWords)

  function openForm() {
    setWords(copy.typePressed)
  }

  return (
    <CodeScanner
      label={copy.typeLabel}
      onTypePress={openForm}
      words={{ searching: words }}
      style={styles.scanner}
    >
      <CodeScannerScene ticket={null} />
    </CodeScanner>
  )
}

const styles = StyleSheet.create({
  scanner: {
    width: SCANNER_WIDTH,
  },
})

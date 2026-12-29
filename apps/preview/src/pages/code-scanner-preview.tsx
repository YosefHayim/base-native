import { useEffect, useState } from 'react'
import { StyleSheet } from 'react-native'
import { CodeScanner } from 'touchmade/code-scanner'

import copy from '@/copy/code-scanner.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { CodeScannerScene, findSceneCode } from '@/pages/code-scanner-scene'

const SCANNER_WIDTH = 216
const SEEN_AGAIN_MILLISECONDS = 400
const sceneCode = findSceneCode(SCANNER_WIDTH)

export function CodeScannerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.statusNote} title={copy.statusTitle}>
        <SampleCase
          api={copy.searchingApi}
          name={copy.searchingName}
          span="half"
        >
          <CodeScanner label={copy.searchingLabel} style={looks.scanner}>
            <CodeScannerScene ticket={null} />
          </CodeScanner>
        </SampleCase>

        <SampleCase api={copy.seenApi} name={copy.seenName} span="half">
          <CodeInSight />
        </SampleCase>

        <SampleCase api={copy.foundApi} name={copy.foundName} span="half">
          <CodeScanner
            code={sceneCode}
            label={copy.foundLabel}
            status="found"
            style={looks.scanner}
          >
            <CodeScannerScene ticket={copy.showcaseGuest} />
          </CodeScanner>
        </SampleCase>

        <SampleCase api={copy.invalidApi} name={copy.invalidName} span="half">
          <CodeScanner
            code={sceneCode}
            words={{ invalid: copy.invalidWords }}
            label={copy.invalidLabel}
            status="invalid"
            style={looks.scanner}
          >
            <CodeScannerScene ticket={copy.showcaseUsedGuest} />
          </CodeScanner>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.toolsNote} title={copy.toolsTitle}>
        <SampleCase api={copy.torchApi} name={copy.torchName} span="half">
          <ScannerWithLight />
        </SampleCase>

        <SampleCase api={copy.typeApi} name={copy.typeName} span="half">
          <ScannerWithTyping />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
    <CodeScanner code={code} label={copy.seenLabel} style={looks.scanner}>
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
      style={looks.scanner}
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
      style={looks.scanner}
    >
      <CodeScannerScene ticket={null} />
    </CodeScanner>
  )
}

const looks = StyleSheet.create({
  scanner: {
    width: SCANNER_WIDTH,
  },
})

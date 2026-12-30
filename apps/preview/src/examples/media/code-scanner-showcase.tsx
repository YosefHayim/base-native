import { useEffect, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import {
  CodeScanner,
  type CodeScannerStatus,
  type ScannedCode,
} from 'touchmade/code-scanner'
import { design } from 'touchmade/design'

import copy from '@/copy/code-scanner.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import {
  CodeScannerScene,
  findSceneCode,
  SCENE_WIDTH,
} from '@/examples/media/code-scanner-scene'

const ALREADY_INSIDE = 128
const SEATS_ON_TICKET = 2
const SEEN_MILLISECONDS = 560
const CHECKED_MILLISECONDS = 1000

type Guest = 'none' | 'welcome' | 'used'

export function CodeScannerShowcase() {
  const [guest, setGuest] = useState<Guest>('none')
  const [status, setStatus] = useState<CodeScannerStatus>('searching')
  const [code, setCode] = useState<ScannedCode | null>(null)
  const [insideCount, setInsideCount] = useState(ALREADY_INSIDE)
  const [isTorchOn, setIsTorchOn] = useState(false)
  const [width, setWidth] = useState(SCENE_WIDTH)

  // A real camera and a real ticket list take their moment as well.
  useEffect(
    function lookAtTicket() {
      if (guest == 'none') {
        return
      }

      const seeing = setTimeout(function seeCode() {
        setCode(findSceneCode(width))
      }, SEEN_MILLISECONDS)

      const checking = setTimeout(function checkCode() {
        if (guest == 'used') {
          setStatus('invalid')
          return
        }

        setStatus('found')
        setInsideCount(function letIn(count) {
          return count + SEATS_ON_TICKET
        })
      }, CHECKED_MILLISECONDS)

      return function lookAway() {
        clearTimeout(seeing)
        clearTimeout(checking)
      }
    },
    [guest, width],
  )

  function showTicket() {
    setGuest('welcome')
  }

  function showUsedTicket() {
    setGuest('used')
  }

  function waitForNext() {
    setGuest('none')
    setCode(null)
    setStatus('searching')
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text accessibilityLiveRegion="polite" style={styles.line}>
          <Text style={styles.count}>{insideCount}</Text>
          {` ${copy.showcaseOf}`}
        </Text>
      </View>

      <View onLayout={rememberWidth}>
        <CodeScanner
          code={code}
          entrance="none"
          words={{
            found: copy.showcaseFound,
            invalid: copy.showcaseInvalid,
            searching: copy.showcaseSearching,
          }}
          label={copy.showcaseLabel}
          onTorchChange={setIsTorchOn}
          status={status}
          torch={isTorchOn}
        >
          <CodeScannerScene lit={isTorchOn} ticket={pickName(guest)} />
        </CodeScanner>
      </View>

      <View style={styles.buttons}>
        {guest == 'none' && (
          <>
            <View style={styles.button}>
              <Button
                entrance="none"
                label={copy.showcaseShowUsed}
                onPress={showUsedTicket}
                variant="outline"
              />
            </View>
            <View style={styles.button}>
              <Button
                entrance="none"
                label={copy.showcaseShow}
                onPress={showTicket}
              />
            </View>
          </>
        )}

        {guest != 'none' && (
          <View style={styles.button}>
            <Button
              disabled={status == 'searching'}
              entrance="none"
              label={copy.showcaseNext}
              onPress={waitForNext}
            />
          </View>
        )}
      </View>
    </ShowcaseSheet>
  )
}

function pickName(guest: Guest) {
  switch (guest) {
    case 'none':
      return null

    case 'welcome':
      return copy.showcaseGuest

    case 'used':
      return copy.showcaseUsedGuest
  }
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  count: {
    color: design.foreground,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  buttons: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
  },
})

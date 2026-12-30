import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { WaveProgress } from 'touchmade/wave-progress'

import copy from '@/copy/wave-progress.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

const STEP_MILLISECONDS = 420
const STEP_SHARE = 3

export function WaveProgressShowcase() {
  const [sentShare, setSentShare] = useState(38)
  const [isPaused, setIsPaused] = useState(false)
  const isSent = sentShare >= 100

  useEffect(
    function sendNextPart() {
      if (isPaused || isSent) {
        return
      }

      const timer = setTimeout(function addPart() {
        setSentShare(Math.min(sentShare + STEP_SHARE, 100))
      }, STEP_MILLISECONDS)

      return function stopSending() {
        clearTimeout(timer)
      }
    },
    [isPaused, isSent, sentShare],
  )

  function handlePress() {
    if (isSent) {
      setSentShare(0)
      return
    }

    setIsPaused(isPaused == false)
  }

  function pickButtonLabel() {
    if (isSent) {
      return copy.showcaseAgain
    }

    if (isPaused) {
      return copy.showcaseResume
    }

    return copy.showcasePause
  }

  function describeSending() {
    if (isSent) {
      return copy.showcaseSent
    }

    const sentSize = Math.round((sentShare / 100) * copy.showcaseSize)
    const sizes = `${sentSize} ${copy.showcaseOf} ${copy.showcaseSize} ${copy.showcaseUnit}`

    if (isPaused) {
      return `${copy.showcasePaused}, ${sizes}`
    }

    return sizes
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseFile}</Text>
      </View>

      <View style={styles.sending}>
        <WaveProgress
          entrance="none"
          label={copy.showcaseFile}
          paused={isPaused}
          size="lg"
          value={sentShare}
        />
        <Text style={styles.line}>{describeSending()}</Text>
      </View>

      <Button
        entrance="none"
        label={pickButtonLabel()}
        onPress={handlePress}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  sending: {
    gap: 12,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
})

import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { WaveProgress } from 'base-native/wave-progress'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/wave-progress.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseFile}</Text>
      </View>

      <View style={looks.sending}>
        <WaveProgress
          entrance="none"
          label={copy.showcaseFile}
          paused={isPaused}
          size="lg"
          value={sentShare}
        />
        <Text style={looks.line}>{describeSending()}</Text>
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

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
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

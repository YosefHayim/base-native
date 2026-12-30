import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { MoodSlider } from 'touchmade/mood-slider'

import copy from '@/copy/mood-slider.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function MoodSliderShowcase() {
  const [mood, setMood] = useState(50)
  const [sentMood, setSentMood] = useState<number | null>(null)

  const isSent = sentMood == mood
  const replies = copy.showcaseReplies
  const replyIndex = Math.round((mood / 100) * (replies.length - 1))

  function sendMood() {
    setSentMood(mood)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.question}>
        <Text style={styles.trip}>{copy.showcaseTrip}</Text>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
      </View>

      <MoodSlider
        label={copy.showcaseTitle}
        onValueChange={setMood}
        value={mood}
      />

      <Text accessibilityLiveRegion="polite" style={styles.reply}>
        {replies[replyIndex]}
      </Text>

      <Button
        disabled={isSent}
        entrance="none"
        label={pickSendLabel(isSent)}
        onPress={sendMood}
      />
    </ShowcaseSheet>
  )
}

function pickSendLabel(isSent: boolean) {
  if (isSent) {
    return copy.showcaseSent
  }

  return copy.showcaseSend
}

const styles = StyleSheet.create({
  question: {
    gap: 4,
  },
  trip: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
    lineHeight: 24,
    textAlign: 'center',
  },
  reply: {
    minHeight: 40,
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
})

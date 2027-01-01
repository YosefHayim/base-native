import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Button } from 'touchmade/button'
import { StreamingText } from 'touchmade/streaming-text'

import copy from '@/copy/streaming-text.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { useUnevenAnswer } from './streaming-text-feed'

export function StreamingTextShowcase() {
  const answer = useUnevenAnswer(copy.showcaseAnswer, 'done')
  const [isArriving, setIsArriving] = useState(false)
  const [isInstant, setIsInstant] = useState(false)

  function askAgain() {
    setIsInstant(false)
    setIsArriving(true)
    answer.askAgain()
  }

  function showAll() {
    setIsInstant(true)
  }

  function rememberEnd() {
    setIsArriving(false)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.talk}>
        <Bubble align="end" entrance="none" variant="secondary">
          <BubbleContent>{copy.showcaseQuestion}</BubbleContent>
        </Bubble>

        <View style={styles.answer}>
          <StreamingText
            instant={isInstant}
            onFinish={rememberEnd}
            size="sm"
            status={answer.status}
            text={answer.text}
          />
        </View>
      </View>

      {isArriving && (
        <View style={styles.buttons}>
          <View style={styles.button}>
            <Button
              entrance="none"
              label={copy.showcaseShowAll}
              onPress={showAll}
              variant="outline"
            />
          </View>
          <View style={styles.button}>
            <Button
              entrance="none"
              label={copy.showcaseStop}
              onPress={answer.stop}
            />
          </View>
        </View>
      )}

      {isArriving == false && (
        <Button
          entrance="none"
          label={copy.showcaseAgain}
          onPress={askAgain}
          variant="outline"
        />
      )}
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  talk: {
    gap: 18,
  },
  // The page keeps its place while the answer grows.
  answer: {
    minHeight: 306,
  },
  buttons: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
  },
})

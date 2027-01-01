import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { Markdown } from 'touchmade/markdown'

import copy from '@/copy/markdown.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const LETTERS_AT_ONCE = 3
const PAUSE_MILLISECONDS = 24

export function MarkdownShowcase() {
  const [text, setText] = useState(copy.showcaseText)
  const [writtenCount, setWrittenCount] = useState(text.length)
  const isWriting = writtenCount < text.length

  useEffect(
    function writeOn() {
      if (isWriting == false) {
        return
      }

      const nextLetters = setTimeout(function addLetters() {
        setWrittenCount(writtenCount + LETTERS_AT_ONCE)
      }, PAUSE_MILLISECONDS)

      return function stopWriting() {
        clearTimeout(nextLetters)
      }
    },
    [isWriting, writtenCount],
  )

  function writeAgain() {
    setWrittenCount(0)
  }

  function showAll() {
    setWrittenCount(text.length)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.answer}>
        <Markdown
          onTextChange={setText}
          size="sm"
          streaming={isWriting}
          text={text.slice(0, writtenCount)}
        />
      </View>

      {isWriting && (
        <Button
          entrance="none"
          label={copy.showcaseSkip}
          onPress={showAll}
          variant="outline"
        />
      )}

      {isWriting == false && (
        <Button
          entrance="none"
          label={copy.showcaseAgain}
          onPress={writeAgain}
          variant="outline"
        />
      )}
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  answer: {
    minHeight: 356,
  },
})

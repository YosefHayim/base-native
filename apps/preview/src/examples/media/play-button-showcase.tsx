import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { PlayButton, type PlayMarkKind } from 'touchmade/play-button'

import copy from '@/copy/play-button.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function PlayButtonShowcase() {
  const [playingPhrase, setPlayingPhrase] = useState('')

  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      {copy.showcasePhrases.map(function showPhrase(phrase) {
        const isPlaying = phrase.spoken == playingPhrase

        function handlePress() {
          if (isPlaying) {
            setPlayingPhrase('')
            return
          }

          setPlayingPhrase(phrase.spoken)
        }

        return (
          <View key={phrase.spoken} style={styles.phrase}>
            <PlayButton
              entrance="none"
              mark={readMark(isPlaying)}
              onPress={handlePress}
            />
            <View style={styles.words}>
              <Text style={styles.spoken}>{phrase.spoken}</Text>
              <Text style={styles.meaning}>{phrase.meaning}</Text>
            </View>
          </View>
        )
      })}
    </ShowcaseSheet>
  )
}

function readMark(isPlaying: boolean): PlayMarkKind {
  if (isPlaying) {
    return 'pause'
  }

  return 'play'
}

const styles = StyleSheet.create({
  phrase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  spoken: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  meaning: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})

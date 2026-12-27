import { design } from 'base-native/design'
import { PlayButton, type PlayMarkKind } from 'base-native/play-button'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/play-button.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function PlayButtonShowcase() {
  const [playingPhrase, setPlayingPhrase] = useState('')

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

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
          <View key={phrase.spoken} style={looks.phrase}>
            <PlayButton
              entrance="none"
              mark={readMark(isPlaying)}
              onPress={handlePress}
            />
            <View style={looks.words}>
              <Text style={looks.spoken}>{phrase.spoken}</Text>
              <Text style={looks.meaning}>{phrase.meaning}</Text>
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

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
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

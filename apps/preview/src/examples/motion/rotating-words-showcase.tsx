import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { RotatingWords } from 'touchmade/rotating-words'

import copy from '@/copy/rotating-words.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function RotatingWordsShowcase() {
  const [firstChoice] = copy.showcasePlaces
  const [word, setWord] = useState(firstChoice?.word ?? '')
  const [isStopped, setIsStopped] = useState(false)
  let action = copy.showcaseStop

  if (isStopped) {
    action = copy.showcaseGoOn
  }

  const choice = copy.showcasePlaces.find(function isForWord(one) {
    return one.word == word
  })

  function stopOrGoOn() {
    setIsStopped(isStopped == false)
  }

  return (
    <ShowcaseSheet>
      <RotatingWords
        onWordChange={setWord}
        paused={isStopped}
        sentence={copy.showcaseSentence}
        words={copy.showcaseWords}
      />

      <CrossFade name={word}>
        <View style={styles.places}>
          {choice?.places.map(function showPlace(place) {
            return (
              <View key={place} style={styles.place}>
                <Text style={styles.placeName}>{place}</Text>
              </View>
            )
          })}
        </View>
      </CrossFade>

      <Button
        entrance="none"
        label={action}
        onPress={stopOrGoOn}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  places: {
    gap: 8,
  },
  place: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: design.radiusLarge,
    borderCurve: 'continuous',
    backgroundColor: design.secondary,
  },
  placeName: {
    color: design.foreground,
    fontSize: 15,
  },
})

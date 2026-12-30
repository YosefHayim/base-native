import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { RadioTuner } from 'touchmade/radio-tuner'

import copy from '@/copy/radio-tuner.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function RadioTunerShowcase() {
  const [stationId, setStationId] = useState('lumen')
  const [isPlaying, setIsPlaying] = useState(true)

  const station = copy.showcaseStations.find(function isTuned({ id }) {
    return id == stationId
  })

  function switchPlaying() {
    setIsPlaying(isPlaying == false)
  }

  let playLabel = copy.showcaseListen

  if (isPlaying) {
    playLabel = copy.showcasePause
  }

  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <RadioTuner
        label={copy.showcaseLabel}
        max={106}
        min={86}
        onValueChange={setStationId}
        options={copy.showcaseStations}
        step={0.1}
        unitLabel={copy.showcaseUnit}
        value={stationId}
      />

      <View style={styles.playing}>
        <View style={styles.words}>
          <Text numberOfLines={1} style={styles.song}>
            {station?.song}
          </Text>
          <Text numberOfLines={1} style={styles.artist}>
            {station?.artist}
          </Text>
        </View>
        <Button
          entrance="none"
          label={playLabel}
          onPress={switchPlaying}
          size="sm"
          variant="outline"
        />
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  playing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  song: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  artist: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})

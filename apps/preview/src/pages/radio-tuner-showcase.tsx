import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { RadioTuner } from 'base-native/radio-tuner'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/radio-tuner.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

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

      <View style={looks.playing}>
        <View style={looks.words}>
          <Text numberOfLines={1} style={looks.song}>
            {station?.song}
          </Text>
          <Text numberOfLines={1} style={looks.artist}>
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

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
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

import { AudioPlayer } from 'base-native/audio-player'
import { design } from 'base-native/design'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/audio-player.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'
import { drawSpeechLevels } from '@/pages/audio-player-levels'
import { Cover } from '@/pages/mini-player-covers'

const EPISODE_SECONDS = 2556
const episodeLevels = drawSpeechLevels(1800)

export function AudioPlayerShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.episode}>
        <View
          accessibilityLabel={copy.showcaseCover}
          role="img"
          style={looks.cover}
        >
          <Cover art="lighthouse" />
        </View>
        <View style={looks.words}>
          <Text style={looks.title}>{copy.showcaseTitle}</Text>
          <Text style={looks.series}>{copy.showcaseSeries}</Text>
        </View>
      </View>

      <AudioPlayer
        chapters={copy.showcaseChapters}
        defaultPosition={748}
        levels={episodeLevels}
        positionLabel={copy.sampleLabel}
        seconds={EPISODE_SECONDS}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  episode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cover: {
    width: 72,
    height: 72,
    overflow: 'hidden',
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  words: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
    lineHeight: 22,
  },
  series: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})

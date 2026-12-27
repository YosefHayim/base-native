import { design } from 'base-native/design'
import { Icon, type IconName } from 'base-native/icon'
import { Lyrics } from 'base-native/lyrics'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/lyrics.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'
import { Cover } from '@/pages/mini-player-covers'
import { usePretendSound } from '@/pages/mini-player-sound'

export function LyricsShowcase() {
  const sound = usePretendSound({
    seconds: copy.showcaseSeconds,
    startPosition: 45.6,
  })

  let label = copy.playLabel
  let sign: IconName = 'play'

  if (sound.isPlaying) {
    label = copy.pauseLabel
    sign = 'pause'
  }

  function togglePlaying() {
    sound.setIsPlaying(sound.isPlaying == false)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.song}>
        <View
          accessibilityLabel={copy.showcaseCover}
          role="img"
          style={looks.cover}
        >
          <Cover art="windows" />
        </View>
        <View style={looks.words}>
          <Text numberOfLines={1} style={looks.title}>
            {copy.showcaseSong}
          </Text>
          <Text style={looks.band}>{copy.showcaseBand}</Text>
        </View>
        <Pressable
          accessibilityLabel={label}
          accessibilityRole="button"
          onPress={togglePlaying}
          style={looks.play}
        >
          <Icon color="primaryForeground" name={sign} width={20} />
        </Pressable>
      </View>

      <Lyrics
        label={copy.sampleLabel}
        lines={copy.showcaseLines}
        onSeek={sound.setPosition}
        playing={sound.isPlaying}
        position={sound.position}
        style={looks.lyrics}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  song: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cover: {
    width: 48,
    height: 48,
    overflow: 'hidden',
    borderRadius: 10,
    borderCurve: 'continuous',
  },
  words: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  band: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  play: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: design.primary,
  },
  lyrics: {
    height: 380,
  },
})

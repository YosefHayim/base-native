import { Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon, type IconName } from 'touchmade/icon'
import { Lyrics } from 'touchmade/lyrics'

import copy from '@/copy/lyrics.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { Cover } from '@/examples/media/mini-player-covers'
import { SoundLine } from '@/sound/sound-line'
import { tracks } from '@/sound/tracks'
import { useSound } from '@/sound/use-sound'

export function LyricsShowcase() {
  const sound = useSound({ track: tracks.windows, startPosition: 29.4 })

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
      <View style={styles.song}>
        <View
          accessibilityLabel={copy.showcaseCover}
          role="img"
          style={styles.cover}
        >
          <Cover art="windows" />
        </View>
        <View style={styles.words}>
          <Text numberOfLines={1} style={styles.title}>
            {copy.showcaseSong}
          </Text>
          <SoundLine line={copy.showcaseBand} problem={sound.problem} />
        </View>
        <Pressable
          accessibilityLabel={label}
          accessibilityRole="button"
          onPress={togglePlaying}
          style={styles.play}
        >
          <Icon color="primaryForeground" name={sign} width={20} />
        </Pressable>
      </View>

      <Lyrics
        label={copy.sampleLabel}
        lines={copy.showcaseLines}
        onSeek={sound.setPosition}
        playing={sound.isPlaying && sound.isLoading == false}
        position={sound.position}
        style={styles.lyrics}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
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

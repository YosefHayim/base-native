import { StyleSheet, Text, View } from 'react-native'
import { AudioPlayer } from 'touchmade/audio-player'
import { design } from 'touchmade/design'

import copy from '@/copy/audio-player.json'
import albumCopy from '@/copy/mini-player.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { Cover } from '@/examples/media/mini-player-covers'
import { useAlbum } from '@/examples/media/use-album'
import { SoundLine } from '@/sound/sound-line'

export function AudioPlayerShowcase() {
  const { song, sound, playNext, playPrevious } = useAlbum(12)

  return (
    <ShowcaseSheet>
      <View style={styles.song}>
        <View
          accessibilityLabel={`${copy.showcaseCover} ${song.title}`}
          role="img"
          style={styles.cover}
        >
          <Cover art={song.art} />
        </View>
        <View style={styles.words}>
          <Text numberOfLines={1} style={styles.title}>
            {song.title}
          </Text>
          <SoundLine line={albumCopy.showcaseBand} problem={sound.problem} />
        </View>
      </View>

      <AudioPlayer
        levels={song.track.levels}
        busy={sound.isLoading}
        onNext={playNext}
        onPlayingChange={sound.setIsPlaying}
        onPrevious={playPrevious}
        onSeek={sound.setPosition}
        onSpeedChange={sound.setSpeed}
        onVolumeChange={sound.setVolume}
        playing={sound.isPlaying}
        position={sound.position}
        words={{ positionInRecording: copy.sampleLabel }}
        seconds={song.track.seconds}
        skipSeconds={0}
        speed={sound.speed}
        volume={sound.volume}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  song: {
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
})

import { StyleSheet, View } from 'react-native'
import { AudioPlayer } from 'touchmade/audio-player'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/audio-player.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { tracks } from '@/sound/tracks'
import { useSound } from '@/sound/use-sound'

import { useAlbum } from './use-album'

const oneSpeed = [1]
const clipSpeeds = [1, 2]

export function AudioPlayerExamples() {
  const parts = useSound({ track: tracks.umbrella, startPosition: 21 })
  const album = useAlbum(0)
  const clip = useSound({ track: tracks.whistledNote })
  const hebrew = useSound({ track: tracks.ferry, startPosition: 26 })

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.partsApi} name={copy.partsName} span="half">
          <AudioPlayer
            chapters={copy.songParts}
            levels={tracks.umbrella.levels}
            busy={parts.isLoading}
            onPlayingChange={parts.setIsPlaying}
            onSeek={parts.setPosition}
            onSpeedChange={parts.setSpeed}
            playing={parts.isPlaying}
            position={parts.position}
            seconds={tracks.umbrella.seconds}
            skipSeconds={5}
            speed={parts.speed}
          />
        </ExampleCase>

        <ExampleCase api={copy.songApi} name={copy.songName} span="half">
          <AudioPlayer
            levels={album.song.track.levels}
            busy={album.sound.isLoading}
            onNext={album.playNext}
            onPlayingChange={album.sound.setIsPlaying}
            onPrevious={album.playPrevious}
            onSeek={album.sound.setPosition}
            playing={album.sound.isPlaying}
            position={album.sound.position}
            seconds={album.song.track.seconds}
            skipSeconds={0}
            speeds={oneSpeed}
          />
        </ExampleCase>

        <ExampleCase api={copy.clipApi} name={copy.clipName} span="half">
          <AudioPlayer
            levels={tracks.whistledNote.levels}
            busy={clip.isLoading}
            onPlayingChange={clip.setIsPlaying}
            onSeek={clip.setPosition}
            onSpeedChange={clip.setSpeed}
            playing={clip.isPlaying}
            position={clip.position}
            seconds={tracks.whistledNote.seconds}
            skipSeconds={2}
            speed={clip.speed}
            speeds={clipSpeeds}
          />
        </ExampleCase>

        <ExampleCase api={copy.offApi} name={copy.offName} span="half">
          <AudioPlayer disabled levels={[]} seconds={0} />
        </ExampleCase>

        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="full">
          <View style={styles.hebrew}>
            <DirectionProvider direction="rtl">
              <AudioPlayer
                chapters={copy.hebrewParts}
                words={{
                  finer: copy.hebrewFiner,
                  positionInRecording: copy.hebrewPlace,
                  scrubHint: copy.hebrewHint,
                }}
                levels={tracks.ferry.levels}
                busy={hebrew.isLoading}
                onPlayingChange={hebrew.setIsPlaying}
                onSeek={hebrew.setPosition}
                onSpeedChange={hebrew.setSpeed}
                onVolumeChange={hebrew.setVolume}
                playing={hebrew.isPlaying}
                position={hebrew.position}
                seconds={tracks.ferry.seconds}
                skipSeconds={5}
                speed={hebrew.speed}
                volume={hebrew.volume}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  hebrew: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
})

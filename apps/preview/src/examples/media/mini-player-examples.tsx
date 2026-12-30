import { StyleSheet, View } from 'react-native'
import { AudioPlayer } from 'touchmade/audio-player'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import { Lyrics } from 'touchmade/lyrics'
import { MiniPlayer } from 'touchmade/mini-player'

import audioCopy from '@/copy/audio-player.json'
import lyricsCopy from '@/copy/lyrics.json'
import copy from '@/copy/mini-player.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { Cover } from '@/examples/media/mini-player-covers'
import { tracks } from '@/sound/tracks'
import { type Sound, useSound } from '@/sound/use-sound'

const oneSpeed = [1]

// What both players of a song have to know about its sound.
function describeSound(sound: Sound) {
  return {
    busy: sound.isLoading,
    onPlayingChange: sound.setIsPlaying,
    playing: sound.isPlaying,
    position: sound.position,
    seconds: sound.track.seconds,
  }
}

export function MiniPlayerExamples() {
  const song = useSound({ track: tracks.windows, startPosition: 20.8 })
  const parts = useSound({ track: tracks.umbrella, startPosition: 21 })
  const hebrew = useSound({ track: tracks.ferry, startPosition: 6 })

  function startHebrewAgain() {
    hebrew.playTrack(tracks.ferry)
  }

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <View style={styles.screen}>
            <MiniPlayer
              {...describeSound(song)}
              cover={<Cover art="windows" />}
              defaultOpen
              defaultPanelOpen
              description={copy.showcaseBand}
              panel={
                <Lyrics
                  lines={lyricsCopy.showcaseLines}
                  onSeek={song.setPosition}
                  playing={song.isPlaying && song.isLoading == false}
                  position={song.position}
                  style={styles.lyrics}
                />
              }
              tint="#8a63c9"
              title={copy.showcaseSongs.windows.title}
            >
              <AudioPlayer
                {...describeSound(song)}
                levels={tracks.windows.levels}
                onSeek={song.setPosition}
                skipSeconds={5}
                speeds={oneSpeed}
              />
            </MiniPlayer>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.partsApi} name={copy.partsName} span="half">
          <View style={styles.screen}>
            <MiniPlayer
              {...describeSound(parts)}
              cover={<Cover art="umbrella" />}
              defaultOpen
              description={copy.showcaseBand}
              tint="#ea6a48"
              title={copy.showcaseSongs.umbrella.title}
            >
              <AudioPlayer
                {...describeSound(parts)}
                chapters={audioCopy.songParts}
                levels={tracks.umbrella.levels}
                onSeek={parts.setPosition}
                onSpeedChange={parts.setSpeed}
                skipSeconds={5}
                speed={parts.speed}
              />
            </MiniPlayer>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="full">
          <View style={styles.screen}>
            <DirectionProvider direction="rtl" style={styles.hebrew}>
              <MiniPlayer
                {...describeSound(hebrew)}
                cover={<Cover art="ferry" />}
                description={copy.hebrewBand}
                onNext={startHebrewAgain}
                words={{
                  openPlayer: copy.hebrewOpen,
                  lyrics: copy.hebrewPanel,
                }}
                panel={
                  <Lyrics
                    words={{ backToSong: lyricsCopy.hebrewFollow }}
                    lines={lyricsCopy.hebrewLines}
                    onSeek={hebrew.setPosition}
                    playing={hebrew.isPlaying && hebrew.isLoading == false}
                    position={hebrew.position}
                    style={styles.lyrics}
                  />
                }
                tint="#2f9a94"
                title={copy.hebrewSong}
              >
                <AudioPlayer
                  {...describeSound(hebrew)}
                  levels={tracks.ferry.levels}
                  onNext={startHebrewAgain}
                  onPrevious={startHebrewAgain}
                  onSeek={hebrew.setPosition}
                  skipSeconds={0}
                  speeds={oneSpeed}
                />
              </MiniPlayer>
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    maxWidth: 320,
    height: 580,
    overflow: 'hidden',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.secondary,
  },
  // As high as the screen between its borders.
  hebrew: {
    height: 578,
  },
  lyrics: {
    flex: 1,
  },
})

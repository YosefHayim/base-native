import { AudioPlayer } from 'base-native/audio-player'
import { design } from 'base-native/design'
import { DirectionProvider } from 'base-native/direction'
import { Lyrics } from 'base-native/lyrics'
import { MiniPlayer } from 'base-native/mini-player'
import { StyleSheet, View } from 'react-native'

import audioCopy from '@/copy/audio-player.json'
import lyricsCopy from '@/copy/lyrics.json'
import copy from '@/copy/mini-player.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { drawSongLevels, drawSpeechLevels } from '@/pages/audio-player-levels'
import { Cover } from '@/pages/mini-player-covers'
import { usePretendSound } from '@/pages/mini-player-sound'

const songLevels = drawSongLevels(360)
const talkLevels = drawSpeechLevels(1800)
const oneSpeed = [1]
const TALK_SECONDS = 2556
const HEBREW_SECONDS = 20

export function MiniPlayerPreview() {
  const song = usePretendSound({
    seconds: lyricsCopy.showcaseSeconds,
    startPosition: 89.4,
  })
  const talk = usePretendSound({ seconds: TALK_SECONDS, startPosition: 1240 })
  const hebrew = usePretendSound({ seconds: HEBREW_SECONDS, startPosition: 6 })

  function startHebrewAgain() {
    hebrew.setPosition(0)
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <View style={looks.screen}>
            <MiniPlayer
              cover={<Cover art="windows" />}
              defaultOpen
              defaultPanelOpen
              description={copy.showcaseBand}
              onPlayingChange={song.setIsPlaying}
              panel={
                <Lyrics
                  lines={lyricsCopy.showcaseLines}
                  onSeek={song.setPosition}
                  playing={song.isPlaying}
                  position={song.position}
                  style={looks.lyrics}
                />
              }
              playing={song.isPlaying}
              position={song.position}
              seconds={lyricsCopy.showcaseSeconds}
              tint="#8a63c9"
              title={lyricsCopy.showcaseSong}
            >
              <AudioPlayer
                levels={songLevels}
                onPlayingChange={song.setIsPlaying}
                onSeek={song.setPosition}
                playing={song.isPlaying}
                position={song.position}
                seconds={lyricsCopy.showcaseSeconds}
                speeds={oneSpeed}
              />
            </MiniPlayer>
          </View>
        </SampleCase>

        <SampleCase api={copy.talkApi} name={copy.talkName} span="half">
          <View style={looks.screen}>
            <MiniPlayer
              cover={<Cover art="lighthouse" />}
              defaultOpen
              description={audioCopy.showcaseSeries}
              onPlayingChange={talk.setIsPlaying}
              playing={talk.isPlaying}
              position={talk.position}
              seconds={TALK_SECONDS}
              tint="#3f6a86"
              title={audioCopy.showcaseTitle}
            >
              <AudioPlayer
                chapters={audioCopy.showcaseChapters}
                levels={talkLevels}
                onPlayingChange={talk.setIsPlaying}
                onSeek={talk.setPosition}
                playing={talk.isPlaying}
                position={talk.position}
                seconds={TALK_SECONDS}
              />
            </MiniPlayer>
          </View>
        </SampleCase>

        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="full">
          <View style={looks.screen}>
            <DirectionProvider direction="rtl" style={looks.hebrew}>
              <MiniPlayer
                cover={<Cover art="umbrella" />}
                description={copy.hebrewBand}
                onNext={startHebrewAgain}
                onPlayingChange={hebrew.setIsPlaying}
                openLabel={copy.hebrewOpen}
                panel={
                  <Lyrics
                    followLabel={lyricsCopy.hebrewFollow}
                    lines={lyricsCopy.hebrewLines}
                    onSeek={hebrew.setPosition}
                    playing={hebrew.isPlaying}
                    position={hebrew.position}
                    style={looks.lyrics}
                  />
                }
                panelLabel={copy.hebrewPanel}
                playing={hebrew.isPlaying}
                position={hebrew.position}
                seconds={HEBREW_SECONDS}
                tint="#ea6a48"
                title={copy.hebrewSong}
              >
                <AudioPlayer
                  levels={songLevels}
                  onNext={startHebrewAgain}
                  onPlayingChange={hebrew.setIsPlaying}
                  onPrevious={startHebrewAgain}
                  onSeek={hebrew.setPosition}
                  playing={hebrew.isPlaying}
                  position={hebrew.position}
                  seconds={HEBREW_SECONDS}
                  skipSeconds={0}
                  speeds={oneSpeed}
                />
              </MiniPlayer>
            </DirectionProvider>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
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

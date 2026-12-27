import { AudioPlayer } from 'base-native/audio-player'
import { DirectionProvider } from 'base-native/direction'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/audio-player.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { drawSongLevels, drawSpeechLevels } from '@/pages/audio-player-levels'

const songLevels = drawSongLevels(420)
const talkLevels = drawSpeechLevels(1800)
const clipLevels = drawSpeechLevels(90)

const oneSpeed = [1]
const clipSpeeds = [1, 2]

const firstSong = { seconds: 214, position: 71 }
const secondSong = { seconds: 187, position: 0 }

export function AudioPlayerPreview() {
  const [songNumber, setSongNumber] = useState(0)
  let song = firstSong

  if (songNumber % 2 == 1) {
    song = secondSong
  }

  // With two songs, the one before is also the one after.
  function playOtherSong() {
    setSongNumber(songNumber + 1)
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.talkApi} name={copy.talkName} span="half">
          <AudioPlayer
            chapters={copy.showcaseChapters}
            defaultPosition={1480}
            levels={talkLevels}
            seconds={2556}
          />
        </SampleCase>

        <SampleCase api={copy.songApi} name={copy.songName} span="half">
          <AudioPlayer
            defaultPosition={song.position}
            key={songNumber}
            levels={songLevels}
            onNext={playOtherSong}
            onPrevious={playOtherSong}
            seconds={song.seconds}
            skipSeconds={0}
            speeds={oneSpeed}
          />
        </SampleCase>

        <SampleCase api={copy.clipApi} name={copy.clipName} span="half">
          <AudioPlayer
            levels={clipLevels}
            seconds={38}
            skipSeconds={5}
            speeds={clipSpeeds}
          />
        </SampleCase>

        <SampleCase api={copy.offApi} name={copy.offName} span="half">
          <AudioPlayer disabled levels={[]} seconds={0} />
        </SampleCase>

        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="full">
          <View style={looks.hebrew}>
            <DirectionProvider direction="rtl">
              <AudioPlayer
                chapters={copy.hebrewChapters}
                defaultPosition={1480}
                finerLabel={copy.hebrewFiner}
                levels={talkLevels}
                positionLabel={copy.hebrewPlace}
                scrubHint={copy.hebrewHint}
                seconds={2556}
              />
            </DirectionProvider>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  hebrew: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
})

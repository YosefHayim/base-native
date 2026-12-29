import { StyleSheet } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { Lyrics } from 'touchmade/lyrics'

import copy from '@/copy/lyrics.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { tracks } from '@/sound/tracks'
import { useSound } from '@/sound/use-sound'

export function LyricsPreview() {
  const large = useSound({ track: tracks.umbrella, startPosition: 21.8 })
  const hebrew = useSound({ track: tracks.ferry, startPosition: 6 })

  function singLarge(seconds: number) {
    large.setPosition(seconds)
    large.setIsPlaying(true)
  }

  function singHebrew(seconds: number) {
    hebrew.setPosition(seconds)
    hebrew.setIsPlaying(true)
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.largeApi} name={copy.largeName} span="full">
          <Lyrics
            lines={copy.exampleLines}
            onSeek={singLarge}
            playing={large.isPlaying && large.isLoading == false}
            position={large.position}
            size="lg"
            style={looks.large}
          />
        </SampleCase>

        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <DirectionProvider direction="rtl">
            <Lyrics
              words={{
                musicWithoutWords: copy.hebrewBreak,
                backToSong: copy.hebrewFollow,
              }}
              label={copy.hebrewLabel}
              lines={copy.hebrewLines}
              onSeek={singHebrew}
              playing={hebrew.isPlaying && hebrew.isLoading == false}
              position={hebrew.position}
              style={looks.half}
            />
          </DirectionProvider>
        </SampleCase>

        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <Lyrics
            lines={copy.showcaseLines}
            position={18.6}
            size="sm"
            style={looks.half}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  large: {
    maxWidth: 420,
    height: 280,
  },
  half: {
    height: 240,
  },
})

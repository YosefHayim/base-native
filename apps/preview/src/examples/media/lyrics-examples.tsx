import { StyleSheet } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { Lyrics } from 'touchmade/lyrics'

import copy from '@/copy/lyrics.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { tracks } from '@/sound/tracks'
import { useSound } from '@/sound/use-sound'

export function LyricsExamples() {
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
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.largeApi} name={copy.largeName} span="full">
          <Lyrics
            lines={copy.exampleLines}
            onSeek={singLarge}
            playing={large.isPlaying && large.isLoading == false}
            position={large.position}
            size="lg"
            style={styles.large}
          />
        </ExampleCase>

        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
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
              style={styles.half}
            />
          </DirectionProvider>
        </ExampleCase>

        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <Lyrics
            lines={copy.showcaseLines}
            position={18.6}
            size="sm"
            style={styles.half}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  large: {
    maxWidth: 420,
    height: 280,
  },
  half: {
    height: 240,
  },
})

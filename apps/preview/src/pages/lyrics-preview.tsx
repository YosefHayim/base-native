import { DirectionProvider } from 'base-native/direction'
import { Lyrics } from 'base-native/lyrics'
import { StyleSheet } from 'react-native'

import copy from '@/copy/lyrics.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { usePretendSound } from '@/pages/mini-player-sound'

export function LyricsPreview() {
  const large = usePretendSound({ seconds: 16, startPosition: 4.6 })
  const hebrew = usePretendSound({ seconds: 20, startPosition: 6 })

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
            playing={large.isPlaying}
            position={large.position}
            size="lg"
            style={looks.large}
          />
        </SampleCase>

        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <DirectionProvider direction="rtl">
            <Lyrics
              breakLabel={copy.hebrewBreak}
              followLabel={copy.hebrewFollow}
              label={copy.hebrewLabel}
              lines={copy.hebrewLines}
              onSeek={singHebrew}
              playing={hebrew.isPlaying}
              position={hebrew.position}
              style={looks.half}
            />
          </DirectionProvider>
        </SampleCase>

        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <Lyrics
            lines={copy.showcaseLines}
            position={79.4}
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

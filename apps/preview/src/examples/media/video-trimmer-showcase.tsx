import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { VideoTrimmer } from 'touchmade/video-trimmer'

import copy from '@/copy/video-trimmer.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import {
  BEST_PART,
  drawFilmFrame,
  FILM_SECONDS,
  FilmFrame,
  useStandInPlayer,
} from './video-trimmer-film'

export function VideoTrimmerShowcase() {
  const [range, setRange] = useState(BEST_PART)
  const [isSaved, setIsSaved] = useState(false)
  const { position, setPosition, isPlaying, setIsPlaying } =
    useStandInPlayer(FIRST_POSITION)

  function saveOrTrimAgain() {
    setIsPlaying(false)
    setIsSaved(isSaved == false)
  }

  function writeLine() {
    if (isSaved) {
      const seconds = (range.end - range.start).toFixed(1)

      return copy.showcaseSaved.replace('{seconds}', seconds)
    }

    return copy.showcaseLine
  }

  function writeButton() {
    if (isSaved) {
      return copy.showcaseAgain
    }

    return copy.showcaseSave
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text accessibilityLiveRegion="polite" style={styles.line}>
          {writeLine()}
        </Text>
      </View>

      <View style={styles.screen}>
        <FilmFrame seconds={position} />
      </View>

      <VideoTrimmer
        disabled={isSaved}
        duration={FILM_SECONDS}
        entrance="none"
        frameRate={24}
        label={copy.sampleLabel}
        maxLength={15}
        onPlayingChange={setIsPlaying}
        onPositionChange={setPosition}
        onValueChange={setRange}
        playing={isPlaying}
        position={position}
        renderFrame={drawFilmFrame}
        value={range}
      />

      <Button entrance="none" label={writeButton()} onPress={saveOrTrimAgain} />
    </ShowcaseSheet>
  )
}

// In the middle of the leap, so the first screen already shows what this is about.
const FIRST_POSITION = 10.75

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  screen: {
    aspectRatio: 16 / 9,
    overflow: 'hidden',
    borderRadius: 14,
    borderCurve: 'continuous',
  },
})

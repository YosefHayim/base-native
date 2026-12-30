import { useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Picture, type PictureImage } from 'touchmade/picture'

import copy from '@/copy/picture.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import {
  DrawnPhoto,
  drawQuickPhoto,
  drawSlowPhoto,
  HUT_PHOTO,
  LAKE_PHOTO,
  STARS_PHOTO,
  WALK_PHOTO,
} from './picture-photos'
import { WALK_PREVIEW } from './picture-previews'

export function PictureShowcase() {
  const [round, setRound] = useState(0)

  function loadAgain() {
    setRound(round + 1)
  }

  return (
    <ShowcaseSheet>
      <PhotosOfWalk key={round} />
      <Button
        entrance="none"
        label={copy.showcaseAgain}
        onPress={loadAgain}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

function PhotosOfWalk() {
  const [hint, setHint] = useState(copy.showcaseLoading)
  const tryCount = useRef(0)

  function rememberLost() {
    tryCount.current += 1
    setHint(copy.showcaseHint)
  }

  function rememberFound() {
    setHint(copy.showcaseWhole)
  }

  // The connection drops once, so the second try works.
  function drawLostPhoto(image: PictureImage) {
    return (
      <DrawnPhoto
        image={image}
        isMissing={tryCount.current == 0}
        milliseconds={900}
      />
    )
  }

  return (
    <View style={styles.walk}>
      <Picture
        entrance="none"
        focus={copy.walkFocus}
        label={copy.walkLabel}
        preview={WALK_PREVIEW}
        ratio={4 / 3}
        renderImage={drawSlowPhoto}
        source={WALK_PHOTO}
      />

      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <View style={styles.row}>
        <Picture
          entrance="none"
          label={copy.lakeLabel}
          ratio={1}
          renderImage={drawQuickPhoto}
          source={LAKE_PHOTO}
          style={styles.small}
        />
        <Picture
          entrance="none"
          label={copy.starsLabel}
          onError={rememberLost}
          onLoad={rememberFound}
          ratio={1}
          renderImage={drawLostPhoto}
          source={STARS_PHOTO}
          style={styles.small}
        />
        <Picture
          entrance="none"
          label={copy.hutLabel}
          ratio={1}
          renderImage={drawQuickPhoto}
          source={HUT_PHOTO}
          style={styles.small}
        />
      </View>

      <Text accessibilityLiveRegion="polite" style={styles.line}>
        {hint}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  walk: {
    gap: 14,
  },
  words: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  line: {
    minHeight: 18,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  small: {
    flex: 1,
    width: 'auto',
  },
})

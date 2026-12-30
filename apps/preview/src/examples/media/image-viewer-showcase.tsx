import { useState } from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { ImageViewer, type ViewerPicture } from 'touchmade/image-viewer'

import copy from '@/copy/image-viewer.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function ImageViewerShowcase() {
  const [isOpen, setIsOpen] = useState(false)
  const [place, setPlace] = useState(0)

  const shownPicture = copy.showcase.pictures[place]

  function handleCoverPress() {
    setIsOpen(true)
  }

  function showThumbnail(picture: ViewerPicture, thumbPlace: number) {
    function handleThumbPress() {
      setPlace(thumbPlace)
    }

    const address = { uri: picture.address }
    const frameLook = pickThumbLook(thumbPlace == place)

    return (
      <Pressable
        accessibilityLabel={picture.label}
        accessibilityRole="button"
        key={picture.label}
        onPress={handleThumbPress}
        style={frameLook}
      >
        <Image resizeMode="cover" source={address} style={styles.picture} />
      </Pressable>
    )
  }

  if (shownPicture == null) {
    return null
  }

  const shownAddress = { uri: shownPicture.address }

  return (
    <ShowcaseSheet>
      <Pressable
        accessibilityLabel={shownPicture.label}
        accessibilityRole="button"
        onPress={handleCoverPress}
        style={styles.cover}
      >
        <CrossFade name={shownPicture.label}>
          <Image
            resizeMode="cover"
            source={shownAddress}
            style={styles.coverPicture}
          />
        </CrossFade>
      </Pressable>

      <View style={styles.thumbs}>
        {copy.showcase.pictures.map(showThumbnail)}
      </View>

      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcase.title}</Text>
        <Text style={styles.line}>{copy.showcase.price}</Text>
      </View>

      <ImageViewer
        entrance="none"
        open={isOpen}
        pictures={copy.showcase.pictures}
        index={place}
        stage="screen"
        onOpenChange={setIsOpen}
        onIndexChange={setPlace}
      />
    </ShowcaseSheet>
  )
}

function pickThumbLook(isCurrent: boolean) {
  if (isCurrent) {
    return [styles.thumb, styles.thumbCurrent]
  }

  return styles.thumb
}

const styles = StyleSheet.create({
  cover: {
    width: '100%',
    height: 220,
    overflow: 'hidden',
    borderRadius: design.radiusLarge,
    backgroundColor: design.secondary,
  },
  coverPicture: {
    width: '100%',
    height: 220,
  },
  picture: {
    width: '100%',
    height: '100%',
  },
  thumbs: {
    flexDirection: 'row',
    gap: 8,
  },
  thumb: {
    width: 56,
    height: 56,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: design.transparent,
    borderRadius: design.radiusMedium,
    backgroundColor: design.secondary,
  },
  thumbCurrent: {
    borderColor: design.primary,
  },
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})

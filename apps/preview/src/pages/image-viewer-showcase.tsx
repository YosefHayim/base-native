import { CrossFade } from 'base-native/cross-fade'
import { ImageViewer, type ViewerPicture } from 'base-native/image-viewer'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/image-viewer.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
        <Image resizeMode="cover" source={address} style={looks.picture} />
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
        style={looks.cover}
      >
        <CrossFade name={shownPicture.label}>
          <Image
            resizeMode="cover"
            source={shownAddress}
            style={looks.coverPicture}
          />
        </CrossFade>
      </Pressable>

      <View style={looks.thumbs}>
        {copy.showcase.pictures.map(showThumbnail)}
      </View>

      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcase.title}</Text>
        <Text style={looks.line}>{copy.showcase.price}</Text>
      </View>

      <ImageViewer
        entrance="none"
        open={isOpen}
        labels={copy.labels}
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
    return [looks.thumb, looks.thumbCurrent]
  }

  return looks.thumb
}

const looks = StyleSheet.create({
  cover: {
    width: '100%',
    height: 220,
    overflow: 'hidden',
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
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
    borderColor: theme.transparent,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  thumbCurrent: {
    borderColor: theme.primary,
  },
  words: {
    gap: 4,
  },
  title: {
    color: theme.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
})
